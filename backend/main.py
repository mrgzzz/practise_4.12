from datetime import date
from typing import List, Optional

from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from database import get_db
import models, schemas

app = FastAPI(title="Car Archive API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/dashboard")
def get_dashboard(db: Session = Depends(get_db)):
    trips_count = db.query(models.Trip).filter(
        models.Trip.status == "В работе"
    ).count()
    repairs_count = db.query(models.Repair).filter(
        models.Repair.status == "В работе"
    ).count()
    total_repair_cost = (
        db.query(models.Repair).with_entities(
            models.Repair.cost
        ).all()
    )
    total = sum(float(c[0]) for c in total_repair_cost) if total_repair_cost else 0

    return {
        "trips_in_progress": trips_count,
        "repairs_in_progress": repairs_count,
        "total_maintenance_cost": total,
    }

@app.get("/api/vehicles", response_model=List[schemas.VehicleOut])
def list_vehicles(
    brand: Optional[str] = None,
    category: Optional[str] = None,
    db: Session = Depends(get_db),
):
    q = db.query(models.Vehicle)
    if brand:
        q = q.filter(models.Vehicle.brand.ilike(f"%{brand}%"))
    if category:
        q = q.filter(models.Vehicle.category == category)
    return q.order_by(models.Vehicle.id).all()


@app.get("/api/vehicles/{vehicle_id}", response_model=schemas.VehicleOut)
def get_vehicle(vehicle_id: int, db: Session = Depends(get_db)):
    v = db.query(models.Vehicle).get(vehicle_id)
    if not v:
        raise HTTPException(404, "ТС не найдено")
    return v


@app.post("/api/vehicles", response_model=schemas.VehicleOut, status_code=201)
def create_vehicle(payload: schemas.VehicleCreate, db: Session = Depends(get_db)):
    v = models.Vehicle(**payload.model_dump())
    db.add(v)
    db.commit()
    db.refresh(v)

    log = models.OperationLog(user_id=1, vehicle_id=v.id, operation="Добавление ТС в базу")
    db.add(log)
    db.commit()

    return v


@app.put("/api/vehicles/{vehicle_id}", response_model=schemas.VehicleOut)
def update_vehicle(vehicle_id: int, payload: schemas.VehicleUpdate,
                   db: Session = Depends(get_db)):
    v = db.query(models.Vehicle).get(vehicle_id)
    if not v:
        raise HTTPException(404, "ТС не найдено")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(v, field, value)
    db.commit()
    db.refresh(v)
    return v


@app.delete("/api/vehicles/{vehicle_id}", status_code=204)
def delete_vehicle(vehicle_id: int, db: Session = Depends(get_db)):
    v = db.query(models.Vehicle).get(vehicle_id)
    if not v:
        raise HTTPException(404, "ТС не найдено")
    db.delete(v)
    db.commit()

@app.get("/api/trips", response_model=List[schemas.TripOut])
def list_trips(
    status: Optional[str] = None,
    driver_id: Optional[int] = None,
    db: Session = Depends(get_db),
):
    q = db.query(models.Trip)
    if status:
        q = q.filter(models.Trip.status == status)
    if driver_id:
        q = q.filter(models.Trip.driver_id == driver_id)
    trips = q.order_by(models.Trip.id).all()

    result = []
    for t in trips:
        trip_dict = schemas.TripOut.model_validate(t).model_dump()
        trip_dict["vehicle_name"] = f"{t.vehicle.brand} {t.vehicle.model}" if t.vehicle else "Неизвестно"
        trip_dict["driver_name"] = t.driver.full_name if t.driver else "Неизвестно"
        result.append(trip_dict)
    return result


@app.post("/api/trips", response_model=schemas.TripOut, status_code=201)
def create_trip(payload: schemas.TripCreate, db: Session = Depends(get_db)):
    t = models.Trip(**payload.model_dump())
    db.add(t)
    db.commit()
    db.refresh(t)

    log = models.OperationLog(
        user_id=t.driver_id,
        vehicle_id=t.vehicle_id,
        operation="Создание рейса"
    )
    db.add(log)
    db.commit()

    result = schemas.TripOut.model_validate(t).model_dump()
    result["vehicle_name"] = f"{t.vehicle.brand} {t.vehicle.model}" if t.vehicle else "Неизвестно"
    result["driver_name"] = t.driver.full_name if t.driver else "Неизвестно"
    return result


@app.delete("/api/trips/{trip_id}", status_code=204)
def delete_trip(trip_id: int, db: Session = Depends(get_db)):
    t = db.query(models.Trip).get(trip_id)
    if not t:
        raise HTTPException(404, "Рейс не найден")
    db.delete(t)
    db.commit()

@app.get("/api/repairs", response_model=List[schemas.RepairOut])
def list_repairs(
    status: Optional[str] = None,
    vehicle_id: Optional[int] = None,
    db: Session = Depends(get_db),
):
    q = db.query(models.Repair)
    if status:
        q = q.filter(models.Repair.status == status)
    if vehicle_id:
        q = q.filter(models.Repair.vehicle_id == vehicle_id)
    repairs = q.order_by(models.Repair.id).all()

    result = []
    for r in repairs:
        repair_dict = schemas.RepairOut.model_validate(r).model_dump()
        repair_dict["vehicle_name"] = f"{r.vehicle.brand} {r.vehicle.model}" if r.vehicle else "Неизвестно"
        result.append(repair_dict)
    return result


@app.post("/api/repairs", response_model=schemas.RepairOut, status_code=201)
def create_repair(payload: schemas.RepairCreate, db: Session = Depends(get_db)):
    r = models.Repair(**payload.model_dump())
    db.add(r)
    db.commit()
    db.refresh(r)

    # Логирование
    log = models.OperationLog(
        user_id=2,
        vehicle_id=r.vehicle_id,
        operation="Создание ремонта"
    )
    db.add(log)
    db.commit()

    result = schemas.RepairOut.model_validate(r).model_dump()
    result["vehicle_name"] = f"{r.vehicle.brand} {r.vehicle.model}" if r.vehicle else "Неизвестно"
    return result


@app.delete("/api/repairs/{repair_id}", status_code=204)
def delete_repair(repair_id: int, db: Session = Depends(get_db)):
    r = db.query(models.Repair).get(repair_id)
    if not r:
        raise HTTPException(404, "Ремонт не найден")
    db.delete(r)
    db.commit()

@app.get("/api/repairs/statistics/by-month")
def repairs_by_month(db: Session = Depends(get_db)):
    """
    Возвращает массив из 12 чисел: количество ремонтов в каждом месяце.
    """
    rows = db.query(models.Repair).all()
    stats = [0] * 12
    for r in rows:
        if r.repair_date:
            stats[r.repair_date.month - 1] += 1
    return {"months": stats, "total": sum(stats)}

@app.get("/api/users", response_model=List[schemas.UserOut])
def list_users(db: Session = Depends(get_db)):
    return db.query(models.User).all()


@app.get("/api/roles", response_model=List[schemas.RoleOut])
def list_roles(db: Session = Depends(get_db)):
    return db.query(models.Role).all()

@app.get("/api/journal", response_model=List[schemas.OperationLogOut])
def list_journal(db: Session = Depends(get_db)):
    return db.query(models.OperationLog).order_by(
        models.OperationLog.id.desc()
    ).all()


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)