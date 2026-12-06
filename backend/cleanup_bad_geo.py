import os
from dotenv import load_dotenv
from pymongo import MongoClient

load_dotenv()
col = MongoClient(os.getenv("MONGO_URL"))[os.getenv("DB_NAME", "swachh_netra")]["complaints"]

bad = []
for d in col.find({}, {"title": 1, "location": 1}):
    try:
        lng, lat = d["location"]["coordinates"]
        ok = -180 <= lng <= 180 and -90 <= lat <= 90
    except Exception:
        ok = False
    if not ok:
        bad.append(d["_id"])
        print("Bad:", d["_id"], d.get("title"), d.get("location"))

if bad:
    col.delete_many({"_id": {"$in": bad}})
print("Deleted", len(bad))