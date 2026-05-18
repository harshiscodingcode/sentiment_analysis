from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from backend.db.database import get_db
from backend.db.models import User, Prediction
from backend.models.schemas import PredictRequest, PredictResponse
from backend.routers.auth import get_current_user
from backend.ml.predictor import predict

router = APIRouter(prefix="/predict", tags=["Prediction"])

@router.post("", response_model=PredictResponse)
def create_prediction(
    request: PredictRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Takes user text, predicts sentiment, saves the result to the database,
    and returns the predicted sentiment + confidence score.
    Requires a valid JWT Bearer token.
    """
    if not request.text or not request.text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty.")

    try:
        # 1. Run Machine Learning Inference
        result = predict(request.text)
        sentiment = result["sentiment"]
        confidence = result["confidence"]

        # 2. Save prediction to Database
        db_prediction = Prediction(
            user_id=current_user.id,
            input_text=request.text,
            sentiment=sentiment,
            confidence=confidence
        )
        db.add(db_prediction)
        db.commit()
        db.refresh(db_prediction)

        # 3. Return response to Frontend
        return PredictResponse(
            sentiment=sentiment,
            confidence=confidence
        )

    except RuntimeError as e:
        # Happens if ML model failed to load
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal Server Error: {str(e)}")
