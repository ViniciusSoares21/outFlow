from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import create_engine, text

from app.core.config import settings
from app.routers import category, debt, installment_payment, payment_destination, installment, report


app = FastAPI(title="Contas a Pagar")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in settings.cors_origins.split(",")],
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(category.router)
app.include_router(debt.router)
app.include_router(installment_payment.router)
app.include_router(payment_destination.router)
app.include_router(installment.router)
app.include_router(report.router)

engine = create_engine(settings.database_url)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/health/db")
def health_db():
    with engine.connect() as conn:
        conn.execute(text("SELECT 1"))
    return {"database": "ok"}
