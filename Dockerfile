FROM python:3.12-slim
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends libgl1 libglib2.0-0 && rm -rf /var/lib/apt/lists/*
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY app.py vision.py drive.py ./
COPY docs docs
CMD ["gunicorn","--workers","1","--timeout","300","--bind","0.0.0.0:8080","app:app"]
