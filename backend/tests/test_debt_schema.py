from datetime import date

import pytest
from pydantic import ValidationError

from app.schemas.debt import DebtCreate


def make_debt(total_amount: str, installment_count: int) -> DebtCreate:
    return DebtCreate(
        description="Compra de teste",
        total_amount=total_amount,
        purchase_date=date(2026, 1, 1),
        category_id=1,
        payment_destination_id=1,
        installment_count=installment_count,
        due_dates=[date(2026, 1, 1)] * installment_count,
    )


@pytest.mark.parametrize(
    ("total_amount", "installment_count"),
    [
        ("100.00", 3),
        ("0.10", 10),  # fronteira: exatamente um centavo por parcela
        ("0.01", 1),
    ],
)
def test_accepts_debt_when_every_installment_has_at_least_one_cent(
    total_amount, installment_count
):
    debt = make_debt(total_amount, installment_count)

    assert debt.installment_count == installment_count


@pytest.mark.parametrize(
    ("total_amount", "installment_count"),
    [
        ("0.09", 10),  # fronteira: falta um centavo
        ("0.05", 10),
        ("0.01", 2),
    ],
)
def test_rejects_debt_when_some_installment_would_be_zero(
    total_amount, installment_count
):
    with pytest.raises(ValidationError, match="pelo menos R\\$ 0,01"):
        make_debt(total_amount, installment_count)
