from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from app.core.database import complaints_col
from app.dependencies.auth import require_role
from app.services.cloudinary_service import upload_image
from app.utils.helpers import fix_id, to_object_id, now, VALID_FLOW, paginate

router = APIRouter(prefix="/crew", tags=["Crew"])

ALLOWED_IMAGES = {"image/jpeg", "image/png", "image/webp"}
MAX_SIZE = 5 * 1024 * 1024


@router.get("/tasks")
def my_tasks(page: int = 1, limit: int = 20, status: str | None = None,
             crew=Depends(require_role("crew"))):
    query = {"assigned_crew_id": str(crew["_id"])}
    if status:
        query["status"] = status
    return paginate(complaints_col, query, page, limit, [("created_at", -1)])


@router.patch("/tasks/{complaint_id}/status")
def update_task(
    complaint_id: str,
    new_status: str = Form(...),
    note: str = Form(""),
    after_photo: UploadFile | None = File(None),
    crew=Depends(require_role("crew")),
):
    oid = to_object_id(complaint_id)
    doc = complaints_col.find_one(
        {"_id": oid, "assigned_crew_id": str(crew["_id"])})
    if not doc:
        raise HTTPException(status_code=404, detail="Task not found")

    if new_status not in ("in_progress", "resolved"):
        raise HTTPException(status_code=400,
                            detail="Crew can set only in_progress or resolved")
    if VALID_FLOW.get(doc["status"]) != new_status:
        raise HTTPException(status_code=400,
                            detail=f"Cannot change from {doc['status']} to {new_status}")

    changes = {"status": new_status}
    if note:
        changes["crew_note"] = note

    if new_status == "resolved":
        if not after_photo:
            raise HTTPException(status_code=400,
                                detail="An after photo is required to resolve")
        if after_photo.content_type not in ALLOWED_IMAGES:
            raise HTTPException(status_code=400, detail="Only JPG, PNG or WEBP photos")
        data = after_photo.file.read()
        if len(data) > MAX_SIZE:
            raise HTTPException(status_code=400, detail="Photo must be under 5 MB")
        changes["after_photo"] = upload_image(data)
        changes["resolved_at"] = now()

    entry = {"status": new_status, "by": str(crew["_id"]), "at": now()}
    if note:
        entry["note"] = note

    complaints_col.update_one(
        {"_id": oid},
        {"$set": changes, "$push": {"status_history": entry}},
    )
    return fix_id(complaints_col.find_one({"_id": oid}))