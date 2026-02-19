from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.database.connection import connect_db, close_db, get_db
from app.routers import employees, attendance


@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_db()
    db = get_db()
    await db.employees.create_index("employee_id", unique=True)
    await db.employees.create_index("email", unique=True)
    await db.attendance.create_index(
        [("employee_id", 1), ("date", 1)], unique=True
    )
    yield
    await close_db()


app = FastAPI(title="HRMS Lite API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(employees.router)
app.include_router(attendance.router)


@app.get("/api/dashboard")
async def dashboard():
    db = get_db()
    from datetime import date

    total_employees = await db.employees.count_documents({})
    today = date.today().isoformat()
    present_today = await db.attendance.count_documents(
        {"date": today, "status": "Present"}
    )
    absent_today = await db.attendance.count_documents(
        {"date": today, "status": "Absent"}
    )

    pipeline = [
        {"$match": {"status": "Present"}},
        {"$group": {"_id": "$employee_id", "total_present": {"$sum": 1}}},
        {"$sort": {"total_present": -1}},
        {"$limit": 5},
    ]
    top_attendees_raw = await db.attendance.aggregate(pipeline).to_list(length=None)

    top_attendees = []
    for item in top_attendees_raw:
        emp = await db.employees.find_one({"employee_id": item["_id"]})
        top_attendees.append(
            {
                "employee_id": item["_id"],
                "full_name": emp["full_name"] if emp else item["_id"],
                "department": emp["department"] if emp else "",
                "total_present": item["total_present"],
            }
        )

    return {
        "total_employees": total_employees,
        "present_today": present_today,
        "absent_today": absent_today,
        "not_marked_today": total_employees - present_today - absent_today,
        "top_attendees": top_attendees,
    }


@app.get("/health")
async def health():
    return {"status": "ok"}
