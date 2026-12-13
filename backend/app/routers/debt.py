from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, selectinload

from app.db.session import get_db
from app.models import Category, Debt, InstallmentPayment, PaymentDestination
from app.schemas.debt import DebtCreate, DebtOut, DebtUpdate

router = APIRouter(prefix="/debts", tags=["debts"])


def get_debt_or_404(debt_id: int, db: Session) -> Debt:
    debt = db.get(Debt, debt_id)
    if debt is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Dívida não encontrada")
    return debt


def validate_references(category_id: int, payment_destination_id: int, db: Session):
    if db.get(Category, category_id) is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Categoria não encontrada")
    if db.get(PaymentDestination, payment_destination_id) is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Destino de pagamento não encontrado")


@router.post("", response_model=DebtOut, status_code=status.HTTP_201_CREATED)
def create_debt(data: DebtCreate, db: Session = Depends(get_db)):
    validate_references(data.category_id, data.payment_destination_id, db)
    debt = Debt(
        **data.model_dump(exclude={"installment_count", "due_dates"})
    )

    total_cents = int(data.total_amount * 100)
    base_cents, extra_cents = divmod(total_cents, data.installment_count)
    installments = []
    for index, due_date in enumerate(data.due_dates):
        installment_cents = base_cents + (1 if index < extra_cents else 0)
        installments.append(
            InstallmentPayment(
                sequence_number=index + 1,
                amount=Decimal(installment_cents).scaleb(-2),
                due_date=due_date,
            )
        )

    db.add(debt)
    try:
        db.flush()
        for installment in installments:
            installment.debt_id = debt.id
        db.add_all(installments)
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status.HTTP_409_CONFLICT, "Não foi possível criar a dívida")
    db.refresh(debt)
    return debt


@router.get("", response_model=list[DebtOut])
def list_debts(db: Session = Depends(get_db)):
    statement = (
        select(Debt)
        .options(selectinload(Debt.installments))
        .order_by(Debt.purchase_date.desc(), Debt.id)
    )
    return db.scalars(statement).all()


@router.get("/{debt_id}", response_model=DebtOut)
def get_debt(debt_id: int, db: Session = Depends(get_db)):
    return get_debt_or_404(debt_id, db)


@router.put("/{debt_id}", response_model=DebtOut)
def update_debt(debt_id: int, data: DebtUpdate, db: Session = Depends(get_db)):
    debt = get_debt_or_404(debt_id, db)
    validate_references(data.category_id, data.payment_destination_id, db)
    for field, value in data.model_dump().items():
        setattr(debt, field, value)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status.HTTP_409_CONFLICT, "Não foi possível atualizar a dívida")
    db.refresh(debt)
    return debt


@router.delete("/{debt_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_debt(debt_id: int, db: Session = Depends(get_db)):
    debt = get_debt_or_404(debt_id, db)
    db.delete(debt)
    db.commit()
