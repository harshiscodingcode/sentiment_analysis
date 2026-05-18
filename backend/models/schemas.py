from pydantic import BaseModel
from uuid import UUID
from datetime import datetime
from typing import Optional

# ──────────────────────────────
# USER SCHEMAS (Auth)
# ──────────────────────────────
class UserCreate(BaseModel):
    email: str
    password: str

class UserResponse(BaseModel):
    id: UUID
    email: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

# ──────────────────────────────
# PREDICTION SCHEMAS
# ──────────────────────────────
class PredictRequest(BaseModel):
    text: str

class PredictResponse(BaseModel):
    sentiment: str
    confidence: float
