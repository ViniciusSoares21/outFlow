from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.report import MonthlyCommitmentOut
from app.services import reports as reports_service

router = APIRouter(prefix="/reports", tags=["reports"])


@router.get("/open-commitments", response_model=list[MonthlyCommitmentOut])
def get_open_commitments(db: Session = Depends(get_db)):
    return reports_service.open_commitments(db)