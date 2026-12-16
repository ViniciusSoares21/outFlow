from datetime import date
from typing import Literal

InstallmentStatus = Literal["paid", "overdue", "pending"]


def compute_status(paid_at: date | None, due_date: date, today: date) -> InstallmentStatus:
    if paid_at is not None:
        return "paid"
    return "overdue" if due_date < today else "pending"