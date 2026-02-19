from fastapi import APIRouter, HTTPException, status
from bson import ObjectId
from datetime import datetime, timezone

from app.database.connection import get_db
from app.models.employee import EmployeeCreate, EmployeeResponse

router = APIRouter(prefix="/api/employees", tags=["employees"])


def serialize_employee(doc: dict) -> dict:
    return {
        "id": str(doc["_id"]),
        "employee_id": doc["employee_id"],
        "full_name": doc["full_name"],
        "email": doc["email"],
        "department": doc["department"],
        "created_at": doc["created_at"],
    }


@router.get("", response_model=list[EmployeeResponse])
async def list_employees():
    db = get_db()
    cursor = db.employees.find().sort("created_at", -1)
    employees = await cursor.to_list(length=None)
    return [serialize_employee(e) for e in employees]


@router.post("", response_model=EmployeeResponse, status_code=status.HTTP_201_CREATED)
async def create_employee(payload: EmployeeCreate):
    db = get_db()

    existing_id = await db.employees.find_one({"employee_id": payload.employee_id})
    if existing_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Employee with ID '{payload.employee_id}' already exists.",
        )

    existing_email = await db.employees.find_one({"email": payload.email})
    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Employee with email '{payload.email}' already exists.",
        )

    doc = {
        **payload.model_dump(),
        "created_at": datetime.now(timezone.utc),
    }

    result = await db.employees.insert_one(doc)
    created = await db.employees.find_one({"_id": result.inserted_id})
    return serialize_employee(created)


@router.delete("/{employee_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_employee(employee_id: str):
    db = get_db()

    employee = await db.employees.find_one({"employee_id": employee_id})
    if not employee:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Employee '{employee_id}' not found.",
        )

    await db.employees.delete_one({"employee_id": employee_id})
    await db.attendance.delete_many({"employee_id": employee_id})
