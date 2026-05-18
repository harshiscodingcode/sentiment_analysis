import os
import re
import pickle

# Get the directory where predictor.py is located
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "model.pkl")
VECTORIZER_PATH = os.path.join(BASE_DIR, "vectorizer.pkl")

# Load the ML artifacts on startup
try:
    with open(MODEL_PATH, "rb") as f:
        model = pickle.load(f)
    with open(VECTORIZER_PATH, "rb") as f:
        vectorizer = pickle.load(f)
    print("[INFO] Model and Vectorizer loaded successfully.")
except FileNotFoundError:
    print("[WARNING] model.pkl or vectorizer.pkl not found! Did you run train.py?")
    model = None
    vectorizer = None


def clean_text(text: str) -> str:
    """Lowercase, remove punctuation and numbers."""
    text = str(text).lower()
    text = re.sub(r"[^a-zA-Z]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def predict(text: str) -> dict:
    """
    Cleans the input text, vectorizes it, and runs inference.
    Returns the predicted sentiment and the confidence probability.
    """
    if not model or not vectorizer:
        raise RuntimeError("Machine Learning model is not loaded.")
        
    cleaned_text = clean_text(text)
    
    # Transform text to numbers
    vector = vectorizer.transform([cleaned_text]).toarray()
    
    # Predict label and get probability
    label = model.predict(vector)[0]
    confidence = float(model.predict_proba(vector).max())
    
    return {
        "sentiment": label,
        "confidence": round(confidence, 4)
    }
