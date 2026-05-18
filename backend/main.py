from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.db.database import Base, engine
from backend.routers import auth, predict, history

# Create database tables automatically if they do not exist
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Sentiment Analysis API",
    description="A 3-tier architecture ML backend for Sentiment Classification",
    version="1.0.0"
)

# Allow React frontend (running on port 3000) to communicate with this backend
origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],  # Allow all HTTP methods (GET, POST, etc.)
    allow_headers=["*"],  # Allow all headers (Authorization, Content-Type, etc.)
)

# Register API Routers
app.include_router(auth.router)
app.include_router(predict.router)
app.include_router(history.router)

@app.get("/", tags=["Health Check"])
def root():
    return {
        "message": "Sentiment Analysis API is running!",
        "docs_url": "/docs"
    }
