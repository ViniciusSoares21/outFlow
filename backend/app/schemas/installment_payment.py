from datetime import date
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field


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
