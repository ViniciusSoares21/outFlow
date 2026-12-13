from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models import Debt, InstallmentPayment
from app.schemas.installment_payment import (
    InstallmentPaymentCreate,
    InstallmentPaymentOut,
    InstallmentPaymentUpdate,
)

router = APIRouter(prefix="/installment-payments", tags=["installment payments"])


def get_installment_or_404(installment_id: int, db: Session) -> InstallmentPayment:
    installment = db.get(InstallmentPayment, installment_id)
    if installment is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Parcela não encontrada")
    return installment


def validate_debt(debt_id: int, db: Session):
    if db.get(Debt, debt_id) is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Dívida não encontrada")


@router.post(
    "", response_model=InstallmentPaymentOut, status_code=status.HTTP_201_CREATED
)
def create_installment(data: InstallmentPaymentCreate, db: Session = Depends(get_db)):
    validate_debt(data.debt_id, db)
    installment = InstallmentPayment(**data.model_dump())
    db.add(installment)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status.HTTP_409_CONFLICT,
            "Já existe uma parcela com essa sequência para a dívida",
        )
    db.refresh(installment)
    return installment


@router.get("", response_model=list[InstallmentPaymentOut])
def list_installments(db: Session = Depends(get_db)):
    return db.scalars(
        select(InstallmentPayment).order_by(
            InstallmentPayment.due_date, InstallmentPayment.id
        )
    ).all()


@router.get("/{installment_id}", response_model=InstallmentPaymentOut)
def get_installment(installment_id: int, db: Session = Depends(get_db)):
    return get_installment_or_404(installment_id, db)


@router.put("/{installment_id}", response_model=InstallmentPaymentOut)
def update_installment(
    installment_id: int,
    data: InstallmentPaymentUpdate,
    db: Session = Depends(get_db),
):
    installment = get_installment_or_404(installment_id, db)
    validate_debt(data.debt_id, db)
    for field, value in data.model_dump().items():
        setattr(installment, field, value)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status.HTTP_409_CONFLICT,
            "Já existe uma parcela com essa sequência para a dívida",
        )
    db.refresh(installment)
    return installment


@router.delete("/{installment_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_installment(installment_id: int, db: Session = Depends(get_db)):
    installment = get_installment_or_404(installment_id, db)
    db.delete(installment)
    db.commit()
