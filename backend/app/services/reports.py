from dataclasses import dataclass
from decimal import Decimal

from sqlalchemy.orm import Session

from app.core.dates import months_between
from app.repositories import installment as installment_repository


@dataclass(frozen=True)
class MonthlyCommitment:
    year: int
    month: int
    total: Decimal


def open_commitments(db: Session) -> list[MonthlyCommitment]:
    totals = installment_repository.sum_open_amount_by_month(db)
    if not totals:
        return []
    zero = Decimal("0.00")
    return [
        MonthlyCommitment(m.year, m.month, totals.get(m, zero))
        for m in months_between(min(totals), max(totals))
    ]