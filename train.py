"""
train.py — Sentiment Analysis ML Training Pipeline
====================================================
Trains a Logistic Regression classifier on TF-IDF features,
evaluates it, and saves the trained model + vectorizer to disk.

Usage:
    python train.py

Outputs:
    backend/ml/model.pkl       — Trained LogisticRegression model
    backend/ml/vectorizer.pkl  — Fitted TfidfVectorizer
"""

import os
import re
import pickle
import json
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report


# ─────────────────────────────────────────
# CONFIG
# ─────────────────────────────────────────
DATA_PATH       = "data.csv"
MODEL_OUT       = os.path.join("backend", "ml", "model.pkl")
VECTORIZER_OUT  = os.path.join("backend", "ml", "vectorizer.pkl")
METADATA_OUT    = os.path.join("backend", "ml", "model_metadata.json")

TEXT_COL        = "Text"
LABEL_COL       = "Sentiment"
MAX_FEATURES    = 5000
TEST_SIZE       = 0.2
RANDOM_STATE    = 42


# ─────────────────────────────────────────
# 1. TEXT CLEANING
# ─────────────────────────────────────────
def clean_text(text: str) -> str:
    """
    Lowercase, remove all non-alphabetic characters,
    and collapse extra whitespace.
    """
    text = str(text).lower()
    text = re.sub(r"[^a-zA-Z]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


# ─────────────────────────────────────────
# 2. LOAD & PREPROCESS DATA
# ─────────────────────────────────────────
def load_data(path: str) -> pd.DataFrame:
    print(f"[INFO] Loading dataset from '{path}' ...")
    df = pd.read_csv(path)

    # Validate required columns
    for col in [TEXT_COL, LABEL_COL]:
        if col not in df.columns:
            raise ValueError(
                f"[ERROR] Column '{col}' not found in dataset. "
                f"Found columns: {df.columns.tolist()}"
            )

    # Drop rows with missing text or label
    df = df.dropna(subset=[TEXT_COL, LABEL_COL])
    df[TEXT_COL] = df[TEXT_COL].astype(str)
    df[LABEL_COL] = df[LABEL_COL].astype(str).str.strip()

    print(f"[INFO] Dataset loaded: {len(df)} rows")
    print(f"[INFO] Sentiment distribution:\n{df[LABEL_COL].value_counts().to_string()}\n")
    return df


# ─────────────────────────────────────────
# 3. FEATURE ENGINEERING
# ─────────────────────────────────────────
def build_features(df: pd.DataFrame):
    """
    Apply text cleaning and TF-IDF vectorization.
    Returns feature matrix X, labels y, and the fitted vectorizer.
    """
    print("[INFO] Cleaning text ...")
    df["cleaned"] = df[TEXT_COL].apply(clean_text)

    print(f"[INFO] Vectorizing with TF-IDF (max_features={MAX_FEATURES}) ...")
    vectorizer = TfidfVectorizer(
        max_features=MAX_FEATURES,
        ngram_range=(1, 2),       # unigrams + bigrams for richer features
        sublinear_tf=True,        # apply log normalization to TF
        min_df=1,                 # keep words that appear at least once
        stop_words="english",     # remove common English stopwords
    )

    X = vectorizer.fit_transform(df["cleaned"]).toarray()
    y = df[LABEL_COL].values

    print(f"[INFO] Feature matrix shape: {X.shape}")
    return X, y, vectorizer


# ─────────────────────────────────────────
# 4. TRAIN MODEL
# ─────────────────────────────────────────
def train_model(X_train, y_train) -> LogisticRegression:
    print("[INFO] Training Logistic Regression model ...")
    model = LogisticRegression(
        max_iter=1000,
        C=1.0,
        solver="lbfgs",   # lbfgs handles multi-class natively in sklearn ≥1.5
        random_state=RANDOM_STATE,
    )
    model.fit(X_train, y_train)
    print("[INFO] Model training complete.")
    return model


# ─────────────────────────────────────────
# 5. EVALUATE MODEL
# ─────────────────────────────────────────
def evaluate_model(model, X_test, y_test, total_size: int) -> dict:
    print("\n" + "=" * 50)
    print("MODEL EVALUATION")
    print("=" * 50)

    y_pred = model.predict(X_test)
    acc = accuracy_score(y_test, y_pred)
    report = classification_report(y_test, y_pred)

    print(f"Accuracy : {acc * 100:.2f}%")
    print(f"\nClassification Report:\n{report}")

    # Return metadata dict for saving
    return {
        "version": "1.0.0",
        "accuracy": round(acc, 4),
        "dataset_size": total_size,
        "features_count": MAX_FEATURES,
        "labels": model.classes_.tolist(),
        "ngram_range": [1, 2],
    }


# ─────────────────────────────────────────
# 6. SAVE ARTIFACTS
# ─────────────────────────────────────────
def save_artifacts(model, vectorizer, metadata: dict):
    os.makedirs(os.path.dirname(MODEL_OUT), exist_ok=True)

    print(f"\n[INFO] Saving model       → {MODEL_OUT}")
    with open(MODEL_OUT, "wb") as f:
        pickle.dump(model, f)

    print(f"[INFO] Saving vectorizer  → {VECTORIZER_OUT}")
    with open(VECTORIZER_OUT, "wb") as f:
        pickle.dump(vectorizer, f)

    print(f"[INFO] Saving metadata    → {METADATA_OUT}")
    with open(METADATA_OUT, "w") as f:
        json.dump(metadata, f, indent=2)

    print("\n[✅] All artifacts saved successfully!\n")


# ─────────────────────────────────────────
# 7. PREDICTION DEMO (sanity check)
# ─────────────────────────────────────────
def predict_sentiment(text: str, model, vectorizer) -> dict:
    """
    Predict sentiment for a single text string.
    Returns label and confidence score.
    """
    cleaned = clean_text(text)
    vector  = vectorizer.transform([cleaned]).toarray()
    label   = model.predict(vector)[0]
    proba   = model.predict_proba(vector).max()

    emoji_map = {
        "Positive": "😊",
        "Negative": "😡",
        "Neutral":  "😐",
    }
    return {
        "text":       text,
        "sentiment":  label,
        "confidence": round(float(proba), 4),
        "emoji":      emoji_map.get(label, "❓"),
    }


# ─────────────────────────────────────────
# MAIN
# ─────────────────────────────────────────
if __name__ == "__main__":
    # Load data
    df = load_data(DATA_PATH)

    # Build features
    X, y, vectorizer = build_features(df)

    # Train / test split
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=TEST_SIZE, random_state=RANDOM_STATE, stratify=y
    )
    print(f"[INFO] Train size: {len(X_train)} | Test size: {len(X_test)}")

    # Train
    model = train_model(X_train, y_train)

    # Evaluate
    metadata = evaluate_model(model, X_test, y_test, total_size=len(df))

    # Save
    save_artifacts(model, vectorizer, metadata)

    # Sanity check predictions
    test_sentences = [
        "This product is absolutely amazing, I love it!",
        "Terrible quality, completely useless waste of money.",
        "It is okay, nothing special about it.",
    ]

    print("─" * 50)
    print("SAMPLE PREDICTIONS")
    print("─" * 50)
    for sentence in test_sentences:
        result = predict_sentiment(sentence, model, vectorizer)
        print(f"  {result['emoji']}  [{result['sentiment']:8s}] ({result['confidence']*100:.1f}%)  \"{result['text']}\"")
    print("─" * 50)
