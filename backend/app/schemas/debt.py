from datetime import date, datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field, model_validator
from pydantic_core import PydanticCustomError

from app.schemas.installment_payment import InstallmentPaymentOut

MIN_INSTALLMENT_AMOUNT = Decimal("0.01")


class DebtBase(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    description: str = Field(min_length=1, max_length=255)
    total_amount: Decimal = Field(gt=0, max_digits=12, decimal_places=2)
    purchase_date: date
    category_id: int = Field(gt=0)
    payment_destination_id: int = Field(gt=0)


class DebtCreate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    description: str = Field(min_length=1, max_length=255)
    total_amount: Decimal = Field(gt=0, max_digits=12, decimal_places=2)
    purchase_date: date
    category_id: int
    payment_destination_id: int
    installment_count: int = Field(default=1, ge=1, le=120)
    due_dates: list[date] = Field(min_length=1)

    @model_validator(mode="after")
    def check_due_dates(self):
        if len(self.due_dates) != self.installment_count:
            raise ValueError("due_dates deve ter exatamente installment_count datas")
        return self

    @model_validator(mode="after")
    def check_minimum_installment_amount(self):
        if self.total_amount < self.installment_count * MIN_INSTALLMENT_AMOUNT:
            raise PydanticCustomError(
                "installment_amount_too_low",
                "O valor total é baixo demais para essa quantidade de parcelas: "
                "cada parcela precisa ter pelo menos R$ 0,01",
            )
        return self


class DebtUpdate(DebtBase):
    pass


class DebtOut(DebtBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    installments: list[InstallmentPaymentOut]
