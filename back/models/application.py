from typing import Optional
from sqlmodel import Field, SQLModel


class Application(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    applicant_id: int = Field(index=True)
    program_id: int = Field(foreign_key="programs.id")
    semester: str = Field(index=True)
    status: str
    created_at: str
