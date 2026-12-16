from dataclasses import dataclass
from datetime import date, timedelta

from fastapi import Depends, HTTPException, Query, status

from app.core.dates import month_range, today_br


@dataclass(frozen=True)
class Period:
    start: date
    end: date  # exclusivo


def get_today() -> date:
    return today_br()


def get_month_period(
    year: int | None = Query(default=None, ge=2000, le=2100),
    month: int | None = Query(default=None, ge=1, le=12),
    today: date = Depends(get_today),
) -> Period:
    start, end = month_range(year or today.year, month or today.month)
    return Period(start, end)


def get_range_period(start: date = Query(...), end: date = Query(...)) -> Period:
    if start > end:
        raise HTTPException(
            status.HTTP_422_UNPROCESSABLE_ENTITY, "start deve ser anterior ou igual a end"
        )
    return Period(start, end + timedelta(days=1))  # o usuário informa o fim inclusivo