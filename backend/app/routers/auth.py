from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from pydantic import BaseModel, Field
from app.core.database import users_col
from app.core.security import hash_password, verify_password, create_token
from app.dependencies.auth import get_current_user
from typing import Optional
from pydantic import BaseModel


router = APIRouter(prefix="/auth", tags=["Auth"])

class RegisterRequest(BaseModel):
    name: str
    email: str
    phone: str | None = None
    password: str = Field(min_length=6)

@router.post("/register")
def register(data: RegisterRequest):
    email = data.email.lower().strip()
    if users_col.find_one({"email": email}):
        raise HTTPException(status_code=400, detail="Email already registered")

    user = {
        "name": data.name,
        "email": email,
        "phone": data.phone,
        "password_hash": hash_password(data.password),
        "role": "citizen",          # everyone starts as citizen
        "created_at": datetime.now().strftime("%Y-%m-%d %H:%M"),
    }
    users_col.insert_one(user)
    return {"id": str(user["_id"]), "name": user["name"],
            "email": email, "role": "citizen"}

@router.post("/login")
def login(form: OAuth2PasswordRequestForm = Depends()):
    user = users_col.find_one({"email": form.username.lower().strip()})
    if not user or not verify_password(form.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Wrong email or password")
    token = create_token(str(user["_id"]), user["role"])
    return {"access_token": token, "token_type": "bearer"}

@router.get("/me")
def me(user=Depends(get_current_user)):
    return user_out(user)

@router.patch("/me")
def update_me(data: ProfileUpdate, user=Depends(get_current_user)):
    changes = {}
    if data.name is not None:
        if not data.name.strip():
            raise HTTPException(status_code=400, detail="Name cannot be empty")
        changes["name"] = data.name.strip()
    if data.phone is not None:
        changes["phone"] = data.phone.strip() or None
    if data.language is not None:
        if data.language not in ("en", "kn"):
            raise HTTPException(status_code=400, detail="Language must be en or kn")
        changes["language"] = data.language
    if data.email_notifications is not None:
        changes["email_notifications"] = data.email_notifications

    if changes:
        users_col.update_one({"_id": user["_id"]}, {"$set": changes})
    return user_out(users_col.find_one({"_id": user["_id"]}))

@router.post("/change-password")
def change_password(data: PasswordChange, user=Depends(get_current_user)):
    if not verify_password(data.current_password, user["password_hash"]):
        raise HTTPException(status_code=400, detail="Current password is wrong")
    users_col.update_one(
        {"_id": user["_id"]},
        {"$set": {"password_hash": hash_password(data.new_password)}},
    )
    return {"ok": True}


class ProfileUpdate(BaseModel):
    name: str | None = None
    phone: str | None = None
    language: str | None = None
    email_notifications: bool | None = None

class PasswordChange(BaseModel):
    current_password: str
    new_password: str = Field(min_length=6)

def user_out(user):
    return {
        "id": str(user["_id"]),
        "name": user["name"],
        "email": user["email"],
        "phone": user.get("phone"),
        "role": user["role"],
        "language": user.get("language", "en"),
        "email_notifications": user.get("email_notifications", True),
    }

class ProfileUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    language: Optional[str] = None            # "en" or "kn"
    email_notifications: Optional[bool] = None


class PasswordChange(BaseModel):
    current_password: str
    new_password: str