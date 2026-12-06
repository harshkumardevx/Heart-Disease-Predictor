# PulseCheck

PulseCheck is a small educational heart disease estimation app. It pairs a Next.js form with a FastAPI endpoint that runs a saved scikit-learn model and returns a class estimate with probabilities.

> **Health notice:** This project is for learning and demonstration only. It is not a medical device, diagnosis, or substitute for advice from a qualified healthcare professional. The repository does not include model training data or evaluation results, so its clinical performance has not been established.

## Project layout

```text
.
├── backend/
│   ├── app.py
│   ├── heart_disease_model.pkl
│   └── requirements.txt
└── frontend/
    ├── app/
    ├── package.json
    └── package-lock.json
```

The model file is included because the API needs it to start. The backend loads it from its working directory, so launch Uvicorn from `backend/`.

## Requirements

- Python 3.13 or newer
- Node.js 20.9 or newer and npm

## Run locally

Open two terminals from the project root.

### 1. Start the API

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment, then install and run the backend:

```bash
# Windows PowerShell
.venv\Scripts\Activate.ps1

# macOS / Linux (use this instead of the Windows command)
# source .venv/bin/activate

python -m pip install -r requirements.txt
uvicorn app:app --reload
```

The API is available at <http://127.0.0.1:8000>. Its interactive API docs are at <http://127.0.0.1:8000/docs>.

### 2. Start the web app

In the second terminal, from the project root:

```bash
cd frontend
npm ci
npm run dev
```

Open <http://localhost:3000>. The frontend currently sends predictions to `http://127.0.0.1:8000/predict`; the backend CORS policy allows the local frontend origin `http://localhost:3000`.

## API

`POST /predict` accepts age, sex, chest pain type, resting blood pressure, cholesterol, fasting blood sugar, resting ECG, maximum heart rate, exercise angina, ST depression (`Oldpeak`), and ST slope. It returns the prediction label and estimated probabilities for both classes.

## GitHub notes

Commit `frontend/package-lock.json` and `backend/heart_disease_model.pkl`; both are needed for reproducible frontend installation and a runnable API. Do not commit virtual environments, dependency folders, build output, or local environment files. The root `.gitignore` excludes those generated and local files.
