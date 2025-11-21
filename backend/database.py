# backend/database.py

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# -----------------------------------------------------------
# DATABASE CONFIGURATION (SQLite - Perfect for small projects)
# -----------------------------------------------------------

DATABASE_URL = "sqlite:///./database.db"

# Connect to SQLite database
engine = create_engine(
    DATABASE_URL, connect_args={"check_same_thread": False}
)

# Session for DB operations
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base class for ORM models
Base = declarative_base()


# -----------------------------------------------------------
# FUNCTION TO INITIALIZE ALL TABLES
# -----------------------------------------------------------

def init_db():
    """
    Creates all database tables using the models defined in models.py
    Called from main.py at app startup.
    """
    from models import User, Debate   # Import models here (avoid circular import)
    Base.metadata.create_all(bind=engine)
