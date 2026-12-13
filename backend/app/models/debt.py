from datetime import date, datetime
from decimal import Decimal

from sqlalchemy import Date, DateTime, ForeignKey, Numeric, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class Debt(Base):
    __tablename__ = "debt"

    id: Mapped[int] = mapped_column(primary_key=True)
    description: Mapped[str] = mapped_column(String(255))
    total_amount: Mapped[Decimal] = mapped_column(Numeric(12, 2))
    purchase_date: Mapped[date] = mapped_column(Date)
    category_id: Mapped[int] = mapped_column(ForeignKey("category.id"))
    payment_destination_id: Mapped[int] = mapped_column(
        ForeignKey("payment_destination.id")
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    category: Mapped["Category"] = relationship(back_populates="debts")
    payment_destination: Mapped["PaymentDestination"] = relationship(
        back_populates="debts"
    )
    installments: Mapped[list["InstallmentPayment"]] = relationship(
        back_populates="debt",
        cascade="all, delete-orphan",
        order_by="InstallmentPayment.sequence_number",
    )