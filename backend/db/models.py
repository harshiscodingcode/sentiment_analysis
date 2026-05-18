import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Boolean, Float, Integer, Text, DateTime, ForeignKey, Uuid
from sqlalchemy.orm import relationship
from .database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Uuid, primary_key=True, default=uuid.uuid4)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    is_active = Column(Boolean, default=True)

    predictions = relationship("Prediction", back_populates="user")

class Prediction(Base):
    __tablename__ = "predictions"

    id = Column(Uuid, primary_key=True, default=uuid.uuid4)
    user_id = Column(Uuid, ForeignKey("users.id"), nullable=False)
    input_text = Column(Text, nullable=False)
    sentiment = Column(String, nullable=False)
    confidence = Column(Float, nullable=False)
    predicted_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="predictions")

class ModelMetadata(Base):
    __tablename__ = "model_metadata"

    id = Column(Uuid, primary_key=True, default=uuid.uuid4)
    version = Column(String, nullable=False)
    accuracy = Column(Float, nullable=False)
    trained_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    dataset_size = Column(Integer, nullable=False)
    features_count = Column(Integer, nullable=False)
