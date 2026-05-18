# 🧠💬 Sentiment Analysis Web App

## 📖 Overview
A production-ready full-stack Sentiment Analysis application that classifies user-input text as **Positive, Negative, or Neutral**. It utilizes a pre-trained scikit-learn machine learning model exposed via a REST API, a sleek React frontend with a rich data analytics dashboard, and a database to store historical predictions per user.

---

## 🏗️ Tech Stack
- **Frontend**: React 18, Vite, Tailwind CSS, Recharts, React Router
- **Backend**: FastAPI, SQLAlchemy, scikit-learn, passlib (bcrypt), python-jose (JWT)
- **Database**: PostgreSQL (via Docker) or SQLite (Local fallback)
- **ML Pipeline**: TF-IDF Vectorization, Logistic Regression

---

## ✨ Features
1. **Real-Time Classification**: Instant sentiment evaluation with a calculated confidence probability.
2. **Analytics Dashboard**: 
   - Time-series line charts tracking sentiment changes.
   - Donut charts representing overall distribution.
   - Histogram bucketing for model confidence.
   - Horizontal bar charts automatically extracting top positive/negative keywords.
3. **Authentication**: JWT-secured login and registration system.
4. **Persistent History**: All user predictions are safely stored and displayed in a feed.
5. **Containerized**: 1-click startup using `docker-compose`.

---

## 🚀 Getting Started

### Option A: The Easy Way (Docker)
1. Ensure [Docker Desktop](https://www.docker.com/products/docker-desktop/) is installed and running.
2. Open your terminal in the project root and run:
   ```bash
   docker compose up --build
   ```
3. Open your browser to [http://localhost:3000](http://localhost:3000)

### Option B: Manual Setup

**1. Train the ML Model**
Run the pipeline to clean data, train the classifier, and output the `.pkl` artifacts.
```bash
python train.py
```

**2. Start the Backend**
```bash
pip install -r backend/requirements.txt
cd backend
uvicorn main:app --reload --port 8000
```
*The API docs will be live at `http://localhost:8000/docs`*

**3. Start the Frontend** (In a new terminal window)
```bash
cd frontend
npm install
npm run dev
```

---

## 📚 REST API Endpoints

| Method | Endpoint | Description | Auth Required? |
|--------|---------|-------------|----------------|
| `POST` | `/auth/register` | Create a new user account | No |
| `POST` | `/auth/login` | Returns a JWT Bearer token | No |
| `POST` | `/predict` | Submit text for classification | Yes |
| `GET`  | `/history` | Returns the user's past predictions | Yes |
| `GET`  | `/keywords`| Returns top 5 positive & negative words | Yes |

---

## 📁 Project Structure

```text
sentiment-analysis/
├── docker-compose.yml       # Orchestrates DB, Backend, and Frontend
├── train.py                 # Offline ML Training Pipeline
├── data.csv                 # Raw review dataset
├── backend/                 # ⚙️ FastAPI Backend
│   ├── main.py              # Application entrypoint
│   ├── db/                  # SQLAlchemy Engine & ORM Models
│   ├── models/              # Pydantic Schemas
│   ├── ml/                  # Loaded .pkl files & predictor script
│   └── routers/             # API Endpoints (auth, predict, history)
└── frontend/                # 🖥️ React UI
    ├── package.json
    └── src/
        ├── App.jsx          # Protected Routing
        ├── api/             # Axios Client & Interceptors
        ├── components/      # UI widgets & Dashboard Charts
        └── pages/           # Home, Login, Register Views
```
