from database import engine
from sqlalchemy import text

try:
    with engine.connect() as conn:
        result = conn.execute(text("SELECT version();"))
        print("✅ Подключение работает. PostgreSQL версия:")
        print(result.fetchone()[0])
except Exception as e:
    print("❌ Ошибка подключения:")
    print(e)