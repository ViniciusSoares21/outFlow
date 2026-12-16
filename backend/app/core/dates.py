from datetime import date, datetime
from zoneinfo import ZoneInfo

TZ = ZoneInfo("America/Sao_Paulo")


def today_br() -> date:
    return datetime.now(TZ).date()

def month_range(year: int, month: int) -> tuple[date, date]:
    """Retorna [início, início do mês seguinte)."""
    start = date(year, month, 1)
    end = date(year + (month == 12), month % 12 + 1, 1)
    return start, end