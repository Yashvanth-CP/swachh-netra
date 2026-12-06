from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from app.core.database import complaints_col, users_col
from app.dependencies.auth import require_role
from app.utils.helpers import fix_id, to_object_id, now
from datetime import datetime
import re
from pydantic import BaseModel, Field
from app.core.security import hash_password
from datetime import datetime, timedelta
from fastapi import Query
from app.utils.helpers import fix_id, to_object_id, now, paginate
import re

FMT = "%Y-%m-%d %H:%M"


router = APIRouter(prefix="/admin", tags=["Admin"])

class AssignRequest(BaseModel):
    crew_id: str

@router.get("/complaints")
def list_all(page: int = 1, limit: int = 20,
             status: str | None = None, category: str | None = None,
             q: str | None = None, sort: str = "newest",
             date_from: str | None = Query(None, alias="from"),
             date_to: str | None = Query(None, alias="to"),
             overdue: bool = False,
             admin=Depends(require_role("admin"))):
    query = {}
    if status:
        query["status"] = status
    if category:
        query["category"] = category
    if q:
        query["title"] = {"$regex": re.escape(q), "$options": "i"}

    created = {}
    if date_from:
        created["$gte"] = date_from
    if date_to:
        created["$lte"] = date_to + " 23:59"
    if overdue:
        if not status:
            query["status"] = {"$ne": "resolved"}
        created["$lt"] = (datetime.now() - timedelta(hours=72)).strftime(FMT)
    if created:
        query["created_at"] = created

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
    by_status = {s: complaints_col.count_documents({"status": s})
                 for s in ["submitted", "assigned", "in_progress", "resolved"]}
    by_category = [
        {"category": x["_id"], "count": x["count"]}
        for x in complaints_col.aggregate(
            [{"$group": {"_id": "$category", "count": {"$sum": 1}}}])
    ]

    # average resolution time (hours)
    hours = []
    for d in complaints_col.find(
            {"status": "resolved", "resolved_at": {"$exists": True}},
            {"created_at": 1, "resolved_at": 1}):
        diff = datetime.strptime(d["resolved_at"], FMT) - datetime.strptime(d["created_at"], FMT)
        hours.append(diff.total_seconds() / 3600)
    avg_hours = round(sum(hours) / len(hours), 2) if hours else None

    # overdue: not resolved and older than 72 hours
    cutoff = (datetime.now() - timedelta(hours=72)).strftime(FMT)
    overdue_count = complaints_col.count_documents(
        {"status": {"$ne": "resolved"}, "created_at": {"$lt": cutoff}})

    # 30-day trend
    today = datetime.now()
    since = (today - timedelta(days=29)).strftime("%Y-%m-%d")
    per_day = {}
    for d in complaints_col.find({"created_at": {"$gte": since}}, {"created_at": 1}):
        day = d["created_at"][:10]
        per_day[day] = per_day.get(day, 0) + 1
    trend = []
    for i in range(29, -1, -1):
        day = (today - timedelta(days=i)).strftime("%Y-%m-%d")
        trend.append({"date": day, "count": per_day.get(day, 0)})

    # crew performance
    crew_performance = []
    for u in users_col.find({"role": "crew"}):
        cid = str(u["_id"])
        crew_hours = []
        for d in complaints_col.find(
                {"assigned_crew_id": cid, "status": "resolved",
                 "resolved_at": {"$exists": True}},
                {"created_at": 1, "resolved_at": 1}):
            diff = datetime.strptime(d["resolved_at"], FMT) - datetime.strptime(d["created_at"], FMT)
            crew_hours.append(diff.total_seconds() / 3600)
        crew_performance.append({
            "crew_id": cid,
            "name": u["name"],
            "resolved": len(crew_hours),
            "avg_hours": round(sum(crew_hours) / len(crew_hours), 2) if crew_hours else None,
        })

    return {
        "total": total,
        "by_status": by_status,
        "by_category": by_category,
        "avg_resolution_hours": avg_hours,
        "overdue_count": overdue_count,
        "trend": trend,
        "crew_performance": crew_performance,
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