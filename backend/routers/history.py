import re
from collections import Counter
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import desc

# Using scikit-learn's built-in stop words for robust keyword extraction
from sklearn.feature_extraction.text import ENGLISH_STOP_WORDS

from backend.db.database import get_db
from backend.db.models import User, Prediction
from backend.routers.auth import get_current_user

router = APIRouter(tags=["Analytics & History"])

@router.get("/history")
def get_history(
    limit: int = 50,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Returns a list of past predictions made by the currently logged-in user,
    ordered by the most recent first.
    """
    predictions = (
        db.query(Prediction)
        .filter(Prediction.user_id == current_user.id)
        .order_by(desc(Prediction.predicted_at))
        .limit(limit)
        .all()
    )
    
    # Format the response safely
    return [
        {
            "id": p.id,
            "text": p.input_text,
            "sentiment": p.sentiment,
            "confidence": p.confidence,
            "predicted_at": p.predicted_at
        }
        for p in predictions
    ]


@router.get("/keywords")
def get_keywords(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Analyzes the user's past predictions to find the top 5 most frequently used
    words in "Positive" reviews and top 5 in "Negative" reviews.
    """
    predictions = db.query(Prediction).filter(Prediction.user_id == current_user.id).all()
    
    pos_words = []
    neg_words = []
    
    for p in predictions:
        # Clean text: lowercasing and keeping only letters
        text = str(p.input_text).lower()
        text = re.sub(r'[^a-z]', ' ', text)
        
        # Tokenize and filter stop words / tiny words
        words = [
            w for w in text.split() 
            if w not in ENGLISH_STOP_WORDS and len(w) > 2
        ]
        
        if p.sentiment == "Positive":
            pos_words.extend(words)
        elif p.sentiment == "Negative":
            neg_words.extend(words)
            
    # Count frequencies
    pos_counts = Counter(pos_words).most_common(5)
    neg_counts = Counter(neg_words).most_common(5)
    
    return {
        "positive": [{"word": w, "count": c} for w, c in pos_counts],
        "negative": [{"word": w, "count": c} for w, c in neg_counts]
    }
