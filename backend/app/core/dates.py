from dataclasses import dataclass
from datetime import date, datetime
from zoneinfo import ZoneInfo

TZ = ZoneInfo("America/Sao_Paulo")


@dataclass(frozen=True, order=True)
class YearMonth:
    year: int
    month: int


def today_br() -> date:
    return datetime.now(TZ).date()


def month_range(year: int, month: int) -> tuple[date, date]:
    """Retorna [início, início do mês seguinte)."""
    start = date(year, month, 1)
    end = date(year + (month == 12), month % 12 + 1, 1)
    return start, end


def months_between(first: YearMonth, last: YearMonth) -> list[YearMonth]:
    """Todos os meses de first a last, inclusive, na ordem."""
    start = first.year * 12 + first.month - 1
    stop = last.year * 12 + last.month - 1
    return [YearMonth(i // 12, i % 12 + 1) for i in range(start, stop + 1)]