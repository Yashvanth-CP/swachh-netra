import random
import sys
from datetime import datetime, timedelta
from app.core.database import complaints_col, users_col
from app.core.security import hash_password

# ---- change these ----
CENTER_LAT, CENTER_LNG = 12.9716, 77.5946   # city center (Bengaluru)
TOTAL = 300                                  # how many complaints to create
HOTSPOT_COUNT = 5                            # number of garbage "hot areas"
# ----------------------

FMT = "%Y-%m-%d %H:%M"
CATEGORIES = ["garbage", "illegal_dumping", "overflowing_bin"]
TITLES = {
    "garbage": ["Garbage not collected", "Waste piled near road", "Uncollected trash"],
    "illegal_dumping": ["Illegal dumping near lake", "Construction waste dumped", "Dumped waste on empty plot"],
    "overflowing_bin": ["Overflowing bin", "Bin not cleared for days", "Public bin full"],
}
FLOW = ["submitted", "assigned", "in_progress", "resolved"]


def fmt(dt):
    return dt.strftime(FMT)


def make_hotspots():
    return [
        (CENTER_LAT + random.uniform(-0.05, 0.05),
         CENTER_LNG + random.uniform(-0.05, 0.05))
        for _ in range(HOTSPOT_COUNT)
    ]


def random_point(hotspots):
    # 60% of complaints near a hotspot, 40% spread around the city
    if random.random() < 0.6:
        lat0, lng0 = random.choice(hotspots)
        return lat0 + random.gauss(0, 0.0007), lng0 + random.gauss(0, 0.0007)
    return (CENTER_LAT + random.uniform(-0.08, 0.08),
            CENTER_LNG + random.uniform(-0.08, 0.08))


def get_or_create_citizens():
    ids = []
    for i in range(1, 4):
        email = f"seedcitizen{i}@test.com"
        user = users_col.find_one({"email": email})
        if not user:
            user = {
                "name": f"Seed Citizen {i}",
                "email": email,
                "phone": None,
                "password_hash": hash_password("test1234"),
                "role": "citizen",
                "created_at": fmt(datetime.now()),
                "is_seed": True,
            }
            users_col.insert_one(user)
        ids.append(str(user["_id"]))
    return ids


def make_complaint(citizen_ids, crew_ids, hotspots):
    # created 4 to 30 days ago, so later steps never land in the future
    created = datetime.now() - timedelta(
        days=random.randint(4, 30),
        hours=random.randint(0, 23),
        minutes=random.randint(0, 59),
    )
    lat, lng = random_point(hotspots)
    category = random.choice(CATEGORIES)
    citizen = random.choice(citizen_ids)

    # without crew accounts, everything stays "submitted"
    final = random.choices(FLOW, weights=[25, 20, 15, 40])[0] if crew_ids else "submitted"

    history = [{"status": "submitted", "by": citizen, "at": fmt(created)}]
    crew_id, resolved_at, t = None, None, created

    if final != "submitted":
        crew_id = random.choice(crew_ids)
        for step in FLOW[1:FLOW.index(final) + 1]:
            t = t + timedelta(hours=random.randint(1, 24))
            history.append({"status": step, "by": crew_id, "at": fmt(t)})
        if final == "resolved":
            resolved_at = fmt(t)

    doc = {
        "citizen_id": citizen,
        "title": random.choice(TITLES[category]),
        "description": "Demo data",
        "category": category,
        "photos": ["https://placehold.co/600x400?text=Garbage"],
        "location": {"type": "Point", "coordinates": [lng, lat]},   # lng first
        "status": final,
        "status_history": history,
        "created_at": fmt(created),
        "is_seed": True,
    }
    if crew_id:
        doc["assigned_crew_id"] = crew_id
    if resolved_at:
        doc["resolved_at"] = resolved_at
    return doc


if __name__ == "__main__":
    if "--clear" in sys.argv:
        c = complaints_col.delete_many({"is_seed": True}).deleted_count
        u = users_col.delete_many({"is_seed": True}).deleted_count
        print(f"Deleted {c} seed complaints and {u} seed users")
        sys.exit()

    citizens = get_or_create_citizens()
    crews = [str(u["_id"]) for u in users_col.find({"role": "crew"})]
    if not crews:
        print("Warning: no crew users found, all complaints will be 'submitted'")

    hotspots = make_hotspots()
    docs = [make_complaint(citizens, crews, hotspots) for _ in range(TOTAL)]
    complaints_col.insert_many(docs)
    print(f"Inserted {len(docs)} demo complaints")