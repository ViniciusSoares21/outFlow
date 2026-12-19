from decimal import Decimal

from pydantic import BaseModel, ConfigDict, computed_field

MONTH_NAMES_PT = (
    "janeiro", "fevereiro", "março", "abril", "maio", "junho",
    "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
)


class MonthlyCommitmentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    year: int
    month: int
    total: Decimal

    @computed_field
    @property
    def name(self) -> str:
        return MONTH_NAMES_PT[self.month - 1]