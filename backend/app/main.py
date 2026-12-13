from fastapi import FastAPI
from sqlalchemy import create_engine, text

from app.core.config import settings

app = FastAPI(title="Contas a Pagar")

engine = create_engine(settings.database_url)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/health/db")
def health_db():
    with engine.connect() as conn:
        conn.execute(text("SELECT 1"))
    return {"database": "ok"}