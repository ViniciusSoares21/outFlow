from sqlalchemy import String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class PaymentDestination(Base):
    __tablename__ = "payment_destination"
    __table_args__ = (
            UniqueConstraint("recipient_name", "institution", name="uq_destination_recipient_institution"),
        )

    id: Mapped[int] = mapped_column(primary_key=True)
    recipient_name: Mapped[str] = mapped_column(String(150))
    institution: Mapped[str] = mapped_column(String(100))

    debts: Mapped[list["Debt"]] = relationship(back_populates="payment_destination")