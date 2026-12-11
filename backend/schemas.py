from datetime import date, datetime
from decimal import Decimal
from typing import Optional
from pydantic import BaseModel, ConfigDict


# ---------- Vehicles ----------
class VehicleBase(BaseModel):
    brand: str
    model: str
    year: Optional[int] = None
    color: Optional[str] = None
    category: Optional[str] = None
    status: str = "Свободен"
    photo_url: Optional[str] = None


class VehicleCreate(VehicleBase):
    pass


class VehicleUpdate(BaseModel):
    brand: Optional[str] = None
    model: Optional[str] = None
    year: Optional[int] = None
    color: Optional[str] = None
    category: Optional[str] = None
    status: Optional[str] = None
    photo_url: Optional[str] = None


class VehicleOut(VehicleBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    created_at: datetime


# ---------- Trips ----------
class TripBase(BaseModel):
    vehicle_id: int
    driver_id: int
    route: str
    start_date: date
    end_date: Optional[date] = None
    status: str = "Запланирован"


class TripCreate(TripBase):
    pass

class TripOut(TripBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    created_at: datetime
    vehicle_name: str = "" # Добавили название ТС
    driver_name: str = ""  # Добавили имя водителя

# ---------- Repairs ----------
class RepairBase(BaseModel):
    vehicle_id: int
    work_type: str
    repair_date: date
    cost: Decimal = Decimal("0")
    status: str = "В работе"


class RepairCreate(RepairBase):
    pass

class RepairOut(RepairBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    created_at: datetime
    vehicle_name: str = "" # Добавили название ТС

# ---------- Users / Roles ----------
class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    full_name: str
    login: str
    role_id: int


class RoleOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    description: Optional[str] = None


# ---------- Operation log ----------
class OperationLogOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    user_id: int
    vehicle_id: Optional[int] = None
    operation: str
    created_at: datetime