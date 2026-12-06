from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from app.core.database import complaints_col, users_col
from app.dependencies.auth import require_role
from app.utils.helpers import fix_id, to_object_id, now
from datetime import datetime
import re
from pydantic import BaseModel, Field
from app.core.security import hash_password

router = APIRouter(prefix="/admin", tags=["Admin"])

class AssignRequest(BaseModel):
    crew_id: str

@router.get("/complaints")
def list_all(page: int = 1, limit: int = 20,
             status: str | None = None, category: str | None = None,
             q: str | None = None, sort: str = "newest",
             admin=Depends(require_role("admin"))):
    query = {}
    if status:
        query["status"] = status
    if category:
        query["category"] = category
    if q:
        query["title"] = {"$regex": re.escape(q), "$options": "i"}   # search in title
    order = -1 if sort == "newest" else 1
    return paginate(complaints_col, query, page, limit, [("created_at", order)])

@router.get("/crews")
def list_crews(admin=Depends(require_role("admin"))):
    crews = []
    for u in users_col.find({"role": "crew"}):
        cid = str(u["_id"])
        crews.append({
            "id": cid,
            "name": u["name"],
            "email": u["email"],
            "phone": u.get("phone"),
            "active_tasks": complaints_col.count_documents(
                {"assigned_crew_id": cid, "status": {"$in": ["assigned", "in_progress"]}}),
            "resolved_count": complaints_col.count_documents(
                {"assigned_crew_id": cid, "status": "resolved"}),
        })
    return crews

@router.patch("/complaints/{complaint_id}/assign")
def assign(complaint_id: str, data: AssignRequest,
           admin=Depends(require_role("admin"))):
    oid = to_object_id(complaint_id)
    complaint = complaints_col.find_one({"_id": oid})
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
    if complaint["status"] != "submitted":
        raise HTTPException(status_code=400,
                            detail="Only 'submitted' complaints can be assigned")

    crew = users_col.find_one({"_id": to_object_id(data.crew_id), "role": "crew"})
    if not crew:
        raise HTTPException(status_code=404, detail="Crew member not found")

    complaints_col.update_one(
        {"_id": oid},
        {
            "$set": {"status": "assigned", "assigned_crew_id": data.crew_id},
            "$push": {"status_history": {
                "status": "assigned", "by": str(admin["_id"]), "at": now()}},
        },
    )
    return fix_id(complaints_col.find_one({"_id": oid}))


@router.get("/analytics/summary")
def summary(admin=Depends(require_role("admin"))):
    total = complaints_col.count_documents({})

    by_status = {
        s: complaints_col.count_documents({"status": s})
        for s in ["submitted", "assigned", "in_progress", "resolved"]
    }

    by_category = [
        {"category": x["_id"], "count": x["count"]}
        for x in complaints_col.aggregate(
            [{"$group": {"_id": "$category", "count": {"$sum": 1}}}]
        )
    ]

    # average time to resolve, in hours
    fmt = "%Y-%m-%d %H:%M"
    hours = []
    resolved = complaints_col.find(
        {"status": "resolved", "resolved_at": {"$exists": True}},
        {"created_at": 1, "resolved_at": 1},
    )
    for d in resolved:
        diff = datetime.strptime(d["resolved_at"], fmt) - datetime.strptime(d["created_at"], fmt)
        hours.append(diff.total_seconds() / 3600)
    avg_hours = round(sum(hours) / len(hours), 2) if hours else None

    return {
        "total": total,
        "by_status": by_status,
        "by_category": by_category,
        "avg_resolution_hours": avg_hours,
    }


@router.get("/analytics/hotspots")
def hotspots(admin=Depends(require_role("admin"))):
    # round coordinates to 3 decimals (about 100 m) and count complaints per spot
    pipeline = [
        {"$group": {
            "_id": {
                "lat": {"$round": [{"$arrayElemAt": ["$location.coordinates", 1]}, 3]},
                "lng": {"$round": [{"$arrayElemAt": ["$location.coordinates", 0]}, 3]},
            },
            "count": {"$sum": 1},
        }},
        {"$sort": {"count": -1}},
        {"$limit": 10},
    ]
    return [
        {"lat": x["_id"]["lat"], "lng": x["_id"]["lng"], "count": x["count"]}
        for x in complaints_col.aggregate(pipeline)
    ]


@router.get("/map")
def map_pins(status: str | None = None, admin=Depends(require_role("admin"))):
    query = {"status": status} if status else {}
    pins = []
    for d in complaints_col.find(query):
        lng, lat = d["location"]["coordinates"]     # stored as [lng, lat]
        pins.append({
            "id": str(d["_id"]),
            "title": d["title"],
            "category": d.get("category"),
            "status": d["status"],
            "lat": lat,
            "lng": lng,
            "photo": (d.get("photos") or [None])[0],
            "created_at": d["created_at"],
        })
    return pins

class CrewCreate(BaseModel):
    name: str
    email: str
    phone: str | None = None
    password: str = Field(min_length=6)

@router.post("/crews")
def create_crew(data: CrewCreate, admin=Depends(require_role("admin"))):
    email = data.email.lower().strip()
    if users_col.find_one({"email": email}):
        raise HTTPException(status_code=400, detail="Email already registered")

    user = {
        "name": data.name,
        "email": email,
        "phone": data.phone,
        "password_hash": hash_password(data.password),
        "role": "crew",
        "created_at": now(),
    }
    users_col.insert_one(user)
    return {"id": str(user["_id"]), "name": user["name"], "email": email,
            "phone": user["phone"], "active_tasks": 0, "resolved_count": 0}