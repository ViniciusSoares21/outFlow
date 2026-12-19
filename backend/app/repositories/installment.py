from collections.abc import Sequence
from datetime import date
from decimal import Decimal

from sqlalchemy import ColumnElement, and_, extract, func, or_, select
from sqlalchemy.orm import Session, joinedload

from app.core.dates import YearMonth
from app.core.installment_status import InstallmentStatus
from app.models import Debt, InstallmentPayment


def _status_condition(status: InstallmentStatus, today: date) -> ColumnElement[bool]:
    """Versão SQL de compute_status. As duas precisam concordar (há teste para isso)."""
    if status == "paid":
        return InstallmentPayment.paid_at.is_not(None)
    unpaid = InstallmentPayment.paid_at.is_(None)
    if status == "overdue":
        return and_(unpaid, InstallmentPayment.due_date < today)
    return and_(unpaid, InstallmentPayment.due_date >= today)


def _statuses_condition(
    statuses: Sequence[InstallmentStatus], today: date
) -> ColumnElement[bool]:
    wanted = set(statuses)
    if wanted == {"pending", "overdue"}:
        # Em aberto = toda parcela não paga. Vale porque due_date é NOT NULL.
        return InstallmentPayment.paid_at.is_(None)
    return or_(*(_status_condition(s, today) for s in wanted))


def find_by_period(
    db: Session,
    start: date,
    end: date,
    today: date,
    statuses: Sequence[InstallmentStatus] | None = None,
) -> list[InstallmentPayment]:
    stmt = (
        select(InstallmentPayment)
        .where(InstallmentPayment.due_date >= start, InstallmentPayment.due_date < end)
        .options(
            joinedload(InstallmentPayment.debt).joinedload(Debt.category),
            joinedload(InstallmentPayment.debt).joinedload(Debt.payment_destination),
        )
        .order_by(InstallmentPayment.due_date, InstallmentPayment.id)
    )
    if statuses:
        stmt = stmt.where(_statuses_condition(statuses, today))
    return list(db.scalars(stmt).all())


def sum_open_amount_by_month(db: Session) -> dict[YearMonth, Decimal]:
    year = extract("year", InstallmentPayment.due_date)
    month = extract("month", InstallmentPayment.due_date)
    stmt = (
        select(year, month, func.sum(InstallmentPayment.amount))
        .where(InstallmentPayment.paid_at.is_(None))
        .group_by(year, month)
        .order_by(year, month)
    )
    return {YearMonth(int(y), int(m)): total for y, m, total in db.execute(stmt)}