from datetime import date
from decimal import Decimal

from sqlalchemy import Date, ForeignKey, Numeric, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class InstallmentPayment(Base):
    __tablename__ = "installment_payment"
    __table_args__ = (
        UniqueConstraint("debt_id", "sequence_number", name="uq_installment_debt_seq"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    debt_id: Mapped[int] = mapped_column(ForeignKey("debt.id", ondelete="CASCADE"))
    sequence_number: Mapped[int]
    amount: Mapped[Decimal] = mapped_column(Numeric(12, 2))
    due_date: Mapped[date] = mapped_column(Date, index=True)
    paid_at: Mapped[date | None] = mapped_column(Date, default=None)

    debt: Mapped["Debt"] = relationship(back_populates="installments")