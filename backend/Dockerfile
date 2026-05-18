FROM python:3.11-slim

WORKDIR /app

# Copy the requirements file into the container
COPY requirements.txt /app/backend/

# Install Python dependencies
RUN pip install --no-cache-dir -r /app/backend/requirements.txt

# Copy the rest of the backend source code
COPY . /app/backend/

# Set Python path so Absolute imports like 'from backend.routers import ...' work
ENV PYTHONPATH=/app

# Expose the FastAPI port
EXPOSE 8000

# Run Uvicorn server
CMD ["uvicorn", "backend.main:app", "--host", "0.0.0.0", "--port", "8000"]
