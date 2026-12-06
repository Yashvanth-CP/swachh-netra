from datetime import datetime
from math import ceil
from bson import ObjectId
from bson.errors import InvalidId
from fastapi import HTTPException

VALID_FLOW = {
    "submitted": "assigned",
    "assigned": "in_progress",
    "in_progress": "resolved",
}

def now():
    return datetime.now().strftime("%Y-%m-%d %H:%M")

def fix_id(doc):
    doc["id"] = str(doc.pop("_id"))
    return doc

def to_object_id(id_str):
    try:
        return ObjectId(id_str)
    except InvalidId:
        raise HTTPException(status_code=400, detail="Invalid ID")

def paginate(collection, query, page=1, limit=20, sort=None):
    page = max(page, 1)
    limit = min(max(limit, 1), 100)          # never more than 100 per page
    total = collection.count_documents(query)

    cursor = collection.find(query)
    if sort:
        cursor = cursor.sort(sort)
    cursor = cursor.skip((page - 1) * limit).limit(limit)

    return {
        "items": [fix_id(d) for d in cursor],
        "total": total,
        "page": page,
        "limit": limit,
        "pages": ceil(total / limit) if total else 0,
    }

def is_overdue(doc):
    if doc.get("status") == "resolved":
        return False
    try:
        created = datetime.strptime(doc["created_at"], "%Y-%m-%d %H:%M")
        return datetime.now() - created > timedelta(hours=72)
    except Exception:
        return False

def paginate(collection, query, page=1, limit=20, sort=None):
    page = max(page, 1)
    limit = min(max(limit, 1), 100)
    total = collection.count_documents(query)

    cursor = collection.find(query)
    if sort:
        cursor = cursor.sort(sort)
    cursor = cursor.skip((page - 1) * limit).limit(limit)

    items = [fix_id(d) for d in cursor]
    for item in items:
        item["is_overdue"] = is_overdue(item)

    return {"items": items, "total": total, "page": page, "limit": limit,
            "pages": ceil(total / limit) if total else 0}