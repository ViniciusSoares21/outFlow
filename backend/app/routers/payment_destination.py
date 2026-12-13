from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models import PaymentDestination
from app.schemas.payment_destination import (
    PaymentDestinationCreate,
    PaymentDestinationOut,
    PaymentDestinationUpdate,
)

router = APIRouter(prefix="/payment-destinations", tags=["payment destinations"])


def get_destination_or_404(destination_id: int, db: Session) -> PaymentDestination:
    destination = db.get(PaymentDestination, destination_id)
    if destination is None:
        raise HTTPException(
            status.HTTP_404_NOT_FOUND, "Destino de pagamento não encontrado"
        )
    return destination


@router.post(
    "", response_model=PaymentDestinationOut, status_code=status.HTTP_201_CREATED
)
def create_destination(
    data: PaymentDestinationCreate, db: Session = Depends(get_db)
):
    destination = PaymentDestination(**data.model_dump())
    db.add(destination)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status.HTTP_409_CONFLICT,
            "Já existe um destino para esse beneficiário e instituição",
        )
    db.refresh(destination)
    return destination


@router.get("", response_model=list[PaymentDestinationOut])
def list_destinations(db: Session = Depends(get_db)):
    return db.scalars(
        select(PaymentDestination).order_by(
            PaymentDestination.recipient_name, PaymentDestination.institution
        )
    ).all()


@router.get("/{destination_id}", response_model=PaymentDestinationOut)
def get_destination(destination_id: int, db: Session = Depends(get_db)):
    return get_destination_or_404(destination_id, db)


@router.put("/{destination_id}", response_model=PaymentDestinationOut)
def update_destination(
    destination_id: int,
    data: PaymentDestinationUpdate,
    db: Session = Depends(get_db),
):
    destination = get_destination_or_404(destination_id, db)
    destination.recipient_name = data.recipient_name
    destination.institution = data.institution
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status.HTTP_409_CONFLICT,
            "Já existe um destino para esse beneficiário e instituição",
        )
    db.refresh(destination)
    return destination


@router.delete("/{destination_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_destination(destination_id: int, db: Session = Depends(get_db)):
    destination = get_destination_or_404(destination_id, db)
    try:
        db.delete(destination)
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status.HTTP_409_CONFLICT,
            "Destino de pagamento em uso por dívidas e não pode ser removido",
        )
