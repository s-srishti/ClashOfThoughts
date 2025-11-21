# backend/models.py

from sqlalchemy import Column, Integer, String, Text
from database import Base


# -------------------------------------
# USER MODEL
# -------------------------------------
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(50))
    email = Column(String(100), unique=True, index=True)
    password = Column(String(200))


# -------------------------------------
# DEBATE MODEL
# -------------------------------------
class Debate(Base):
    __tablename__ = "debates"

    id = Column(Integer, primary_key=True, index=True)
    topic = Column(String(200))
    transcript = Column(Text)          # Full debate transcript (JSON or text)
    verdict = Column(String(50))       # Winner: "Proposition" / "Opposition"
    judge_summary = Column(Text)       # Judge explanation
    created_by = Column(Integer)       # user id (optional)
