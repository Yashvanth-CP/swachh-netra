from datetime import datetime
from fastapi import APIRouter, Depends
from app.core.database import complaints_col, users_col
from app.dependencies.auth import get_current_user

router = APIRouter(tags=["Public & Notifications"])

FMT = "%Y-%m-%d %H:%M"

@router.get("/public/stats")
def public_stats():
    total = complaints_col.count_documents({})
    resolved = complaints_col.count_documents({"status": "resolved"})

    hours = []
    done = complaints_col.find(
        {"status": "resolved", "resolved_at": {"$exists": True}},
        {"created_at": 1, "resolved_at": 1},
    )
    for d in done:
        diff = datetime.strptime(d["resolved_at"], FMT) - datetime.strptime(d["created_at"], FMT)
        hours.append(diff.total_seconds() / 3600)
    avg = round(sum(hours) / len(hours), 2) if hours else 0

    return {
        "total": total,
        "resolved": resolved,
        "avg_resolution_hours": avg,
        "active_crews": users_col.count_documents({"role": "crew"}),
    }

@router.get("/public/map")
def public_map():
    pins = []
    for d in complaints_col.find({}, {"location": 1, "status": 1, "category": 1}).limit(2000):
        lng, lat = d["location"]["coordinates"]
        pins.append({"lat": lat, "lng": lng, "status": d["status"],
                     "category": d.get("category")})
    return pins

# Notifications are not built yet: these return "nothing new" so the bell works.
@router.get("/notifications")
def notifications(limit: int = 20, user=Depends(get_current_user)):
    return {"items": [], "unread_count": 0}

@router.patch("/notifications/{notification_id}/read")
def mark_read(notification_id: str, user=Depends(get_current_user)):
    return {"ok": True}

@router.post("/notifications/read-all")
def read_all(user=Depends(get_current_user)):
    return {"ok": True}