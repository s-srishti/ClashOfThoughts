# backend/auth.py

from models import User
from database import SessionLocal
from werkzeug.security import generate_password_hash, check_password_hash


# -------------------------
# REGISTER USER
# -------------------------
def register_user(data: dict):
    db = SessionLocal()

    name = data.get("name")
    email = data.get("email")
    password = data.get("password")

    if not name or not email or not password:
        return {"status": "error", "message": "All fields are required."}

    # Check if user already exists
    existing = db.query(User).filter(User.email == email).first()
    if existing:
        return {"status": "error", "message": "User already exists."}

    # Hash password
    hashed_pw = generate_password_hash(password)

    # Create user object
    user = User(name=name, email=email, password=hashed_pw)

    # Save to DB
    db.add(user)
    db.commit()
    db.refresh(user)

    db.close()
    return {"status": "success", "message": "User registered successfully!"}


# -------------------------
# LOGIN USER
# -------------------------
def login_user(data: dict):
    db = SessionLocal()

    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return {"status": "error", "message": "Email and password required."}

    # Find user
    user = db.query(User).filter(User.email == email).first()

    if not user:
        return {"status": "error", "message": "User not found."}

    # Check password
    if not check_password_hash(user.password, password):
        return {"status": "error", "message": "Incorrect password."}

    db.close()

    return {
        "status": "success",
        "message": "Login successful!",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email
        }
    }
