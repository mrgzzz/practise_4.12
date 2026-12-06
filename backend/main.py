from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from db import get_vehicles, get_trips, get_repairs, get_journal

app = FastAPI(title="Car Archive API")

# Настройка CORS (разрешаем фронтенду делать запросы)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # В продакшене лучше указать конкретный адрес фронтенда
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "API работает!"}

# Эндпоинты для получения данных (наши таблицы)
@app.get("/api/vehicles")
def api_vehicles():
    return get_vehicles()

@app.get("/api/trips")
def api_trips():
    return get_trips()

@app.get("/api/repairs")
def api_repairs():
    return get_repairs()

@app.get("/api/journal")
def api_journal():
    return get_journal()