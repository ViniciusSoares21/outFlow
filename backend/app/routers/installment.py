from datetime import date

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.installment_status import InstallmentStatus
from app.db.session import get_db
from app.repositories import installment as installment_repository
from app.routers.dependencies import (
    Period,
    get_month_period,
    get_range_period,
    get_today,
)
from app.schemas.installment_payment import InstallmentOut

router = APIRouter(prefix="/installments", tags=["installments"])


@router.get("", response_model=list[InstallmentOut])
def list_installments_by_month(
    period: Period = Depends(get_month_period),
    statuses: list[InstallmentStatus] | None = Query(default=None, alias="status"),
    today: date = Depends(get_today),
    db: Session = Depends(get_db),
):
    return installment_repository.find_by_period(db, period.start, period.end, today, statuses)


@router.get("/range", response_model=list[InstallmentOut])
def list_installments_by_range(
    period: Period = Depends(get_range_period),
    statuses: list[InstallmentStatus] | None = Query(default=None, alias="status"),
    today: date = Depends(get_today),
    db: Session = Depends(get_db),
):
    return installment_repository.find_by_period(db, period.start, period.end, today, statuses)