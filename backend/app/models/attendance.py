from pydantic import BaseModel, Field
from typing import Literal, Optional
from datetime import date, datetime


class AttendanceBase(BaseModel):
    employee_id: str = Field(..., min_length=1)
    date: date
    status: Literal["Present", "Absent"]


class AttendanceCreate(AttendanceBase):
    pass


class AttendanceResponse(AttendanceBase):
    id: str
    full_name: Optional[str] = None
    department: Optional[str] = None
    marked_at: datetime

    class Config:
        populate_by_name = True
