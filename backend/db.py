import os
import psycopg2
from psycopg2.extras import RealDictCursor
from dotenv import load_dotenv

# Загружаем переменные из .env
load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

# Функция для подключения к БД
def get_db_connection():
    conn = psycopg2.connect(DATABASE_URL)
    return conn

# === ФУНКЦИИ ДЛЯ ПОЛУЧЕНИЯ ДАННЫХ ===

def get_vehicles():
    """Получить список всех ТС (для Дашборда)"""
    conn = get_db_connection()
    # RealDictCursor позволяет возвращать данные в виде словарей (как JSON), а не кортежей
    cursor = conn.cursor(cursor_factory=RealDictCursor) 
    cursor.execute("SELECT id, name, category FROM vehicles ORDER BY id;")
    result = cursor.fetchall()
    cursor.close()
    conn.close()
    return result

def get_trips():
    """Получить список рейсов"""
    conn = get_db_connection()
    cursor = conn.cursor(cursor_factory=RealDictCursor)
    cursor.execute("""
        SELECT t.id, v.name as vehicle, t.driver, t.route, t.date, t.status 
        FROM trips t
        JOIN vehicles v ON t.vehicle_id = v.id
        ORDER BY t.id DESC;
    """)
    result = cursor.fetchall()
    cursor.close()
    conn.close()
    return result

def get_repairs():
    """Получить список ремонтов"""
    conn = get_db_connection()
    cursor = conn.cursor(cursor_factory=RealDictCursor)
    cursor.execute("""
        SELECT r.id, v.name as vehicle, r.work_type, r.date, r.cost, r.status 
        FROM repairs r
        JOIN vehicles v ON r.vehicle_id = v.id
        ORDER BY r.id DESC;
    """)
    result = cursor.fetchall()
    cursor.close()
    conn.close()
    return result

def get_journal():
    """Получить журнал операций"""
    conn = get_db_connection()
    cursor = conn.cursor(cursor_factory=RealDictCursor)
    cursor.execute("""
        SELECT j.id, j.date, v.name as vehicle, j.operation, j.user_name 
        FROM journal j
        JOIN vehicles v ON j.vehicle_id = v.id
        ORDER BY j.id DESC;
    """)
    result = cursor.fetchall()
    cursor.close()
    conn.close()
    return result