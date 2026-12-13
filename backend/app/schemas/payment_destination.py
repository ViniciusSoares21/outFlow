from pydantic import BaseModel, ConfigDict, Field


class PaymentDestinationBase(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    recipient_name: str = Field(min_length=1, max_length=150)
    institution: str = Field(min_length=1, max_length=100)


class PaymentDestinationCreate(PaymentDestinationBase):
    pass


class PaymentDestinationUpdate(PaymentDestinationBase):
    pass


class PaymentDestinationOut(PaymentDestinationBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
