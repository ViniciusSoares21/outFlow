from datetime import date
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field, computed_field

from app.core.dates import today_br
from app.core.installment_status import InstallmentStatus, compute_status
from app.schemas.category import CategoryOut
from app.schemas.payment_destination import PaymentDestinationOut

class InstallmentPaymentBase(BaseModel):
    debt_id: int = Field(gt=0)
    sequence_number: int = Field(gt=0)
    amount: Decimal = Field(gt=0, max_digits=12, decimal_places=2)
    due_date: date
    paid_at: date | None = None


class InstallmentPaymentCreate(InstallmentPaymentBase):
    pass


class InstallmentPaymentUpdate(InstallmentPaymentBase):
    pass


class InstallmentPaymentOut(InstallmentPaymentBase):
    model_config = ConfigDict(from_attributes=True)

    id: int

class DebtSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    description: str
    total_amount: Decimal
    category: CategoryOut
    payment_destination: PaymentDestinationOut


class InstallmentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    sequence_number: int
    amount: Decimal
    due_date: date
    paid_at: date | None
    debt: DebtSummary

    @computed_field
    @property
    def status(self) -> InstallmentStatus:
        return compute_status(self.paid_at, self.due_date, today_br())
