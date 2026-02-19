from fastapi import APIRouter, HTTPException, Query, status
from datetime import datetime, timezone
from typing import Optional

from app.database.connection import get_db
from app.models.attendance import AttendanceCreate, AttendanceResponse

router = APIRouter(prefix="/api/attendance", tags=["attendance"])


def serialize_attendance(doc: dict, employee: dict = None) -> dict:
    return {
        "id": str(doc["_id"]),
        "employee_id": doc["employee_id"],
        "date": doc["date"],
        "status": doc["status"],
        "full_name": employee["full_name"] if employee else doc.get("full_name"),
        "department": employee["department"] if employee else doc.get("department"),
        "marked_at": doc["marked_at"],
    }


@router.get("", response_model=list[AttendanceResponse])
async def list_attendance(date: Optional[str] = Query(None)):
    db = get_db()
    query = {}
    if date:
        query["date"] = date
    cursor = db.attendance.find(query).sort("marked_at", -1)
    records = await cursor.to_list(length=None)

    result = []
    for rec in records:
        emp = await db.employees.find_one({"employee_id": rec["employee_id"]})
        result.append(serialize_attendance(rec, emp))
    return result


@router.get("/{employee_id}", response_model=list[AttendanceResponse])
async def get_employee_attendance(employee_id: str):
    db = get_db()

    employee = await db.employees.find_one({"employee_id": employee_id})
    if not employee:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Employee '{employee_id}' not found.",
        )

    cursor = db.attendance.find({"employee_id": employee_id}).sort("date", -1)
    records = await cursor.to_list(length=None)
    return [serialize_attendance(rec, employee) for rec in records]


@router.post("", response_model=AttendanceResponse, status_code=status.HTTP_201_CREATED)
async def mark_attendance(payload: AttendanceCreate):
    db = get_db()

    employee = await db.employees.find_one({"employee_id": payload.employee_id})
    if not employee:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Employee '{payload.employee_id}' not found.",
        )

    date_str = payload.date.isoformat()
    existing = await db.attendance.find_one(
        {"employee_id": payload.employee_id, "date": date_str}
    )
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Attendance for '{payload.employee_id}' on {date_str} already marked.",
        )

    doc = {
        "employee_id": payload.employee_id,
        "date": date_str,
        "status": payload.status,
        "marked_at": datetime.now(timezone.utc),
    }

    result = await db.attendance.insert_one(doc)
    created = await db.attendance.find_one({"_id": result.inserted_id})
    return serialize_attendance(created, employee)
