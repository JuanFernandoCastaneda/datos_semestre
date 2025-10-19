import os
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import Session, create_engine, select

from models import Application, Program

BASE_DIR = Path(__file__).resolve().parent
DEFAULT_DB_PATH = BASE_DIR / "data" / "app.db"
DEFAULT_SQLITE_URL = f"sqlite:///{DEFAULT_DB_PATH.as_posix()}"
DATABASE_URL = os.getenv("DATABASE_URL", DEFAULT_SQLITE_URL)

engine = create_engine(
    DATABASE_URL,
    connect_args=(
        {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}
    ),
)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


def available_semesters(session: Session) -> list[str]:
    rows = session.exec(select(Application.semester).distinct()).all()
    return sorted({row for row in rows})


def available_programs(session: Session) -> list[Program]:
    statement = select(Program).order_by(Program.name)
    return list(session.exec(statement).all())


@app.get("/api/semesters")
def list_semesters():
    with Session(engine) as session:
        semesters = available_semesters(session)
    return {"semesters": semesters}


@app.get("/api/programs")
def list_programs():
    with Session(engine) as session:
        programs = available_programs(session)
    return {
        "programs": [
            {
                "id": program.id,
                "name": program.name,
            }
            for program in programs
        ]
    }


def total_applicants(session: Session, semester: str, program_id: Optional[int]) -> int:
    statement = select(Application.applicant_id).where(Application.semester == semester)
    if program_id is not None:
        statement = statement.where(Application.program_id == program_id)
    statement = statement.distinct()
    return len(session.exec(statement).all())


def admitted_applicants(
    session: Session, semester: str, program_id: Optional[int]
) -> int:
    statement = (
        select(Application.applicant_id)
        .where(Application.semester == semester)
        .where(Application.status == "ADMITIDO")
    )
    if program_id is not None:
        statement = statement.where(Application.program_id == program_id)
    statement = statement.distinct()
    return len(session.exec(statement).all())


def enrolled_applicants(
    session: Session, semester: str, program_id: Optional[int]
) -> int:
    statement = (
        select(Application.applicant_id)
        .where(Application.semester == semester)
        .where(Application.status == "MATRICULADO")
    )
    if program_id is not None:
        statement = statement.where(Application.program_id == program_id)
    statement = statement.distinct()
    return len(session.exec(statement).all())


def build_metrics(session: Session, semester: str, program_id: Optional[int]):
    total = total_applicants(session, semester, program_id)
    admitted = admitted_applicants(session, semester, program_id)
    enrolled = enrolled_applicants(session, semester, program_id)
    conversion_admission = round(admitted / total, 4) if total != 0 else 0.0
    conversion_enrollment = round(enrolled / total, 4) if total != 0 else 0.0
    return {
        "total_applicants": total,
        "admitted": admitted,
        "enrolled": enrolled,
        "conversion_admission": conversion_admission,
        "conversion_enrollment": conversion_enrollment,
    }


@app.get("/api/metrics")
def admissions_metrics(semester: str = Query(...)):
    with Session(engine) as session:
        overall_metrics = build_metrics(session, semester, None)
        program_metrics = []
        for program in available_programs(session):
            metrics = build_metrics(session, semester, program.id)
            program_metrics.append(
                {
                    "program": {"id": program.id, "name": program.name},
                    "metrics": metrics,
                }
            )

        return {
            "semester": semester,
            "metrics": overall_metrics,
            "per_program": program_metrics,
        }
