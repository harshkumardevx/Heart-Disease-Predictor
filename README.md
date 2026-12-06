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

Open <http://localhost:3000>. Unless configured otherwise, the frontend sends predictions to `http://127.0.0.1:8000/predict`. Set `NEXT_PUBLIC_API_URL` in `frontend/.env.local` to use a different API URL. The backend CORS policy allows `http://localhost:3000` by default; `FRONTEND_ORIGINS` can override it with a comma-separated list of frontend origins.

## Deploy

This repository has two apps, so deploy the API and frontend as separate services. One straightforward setup is Render for FastAPI and Vercel for Next.js.

### 1. Deploy the API on Render

1. In Render, create a **New Web Service** and connect this GitHub repository.
2. Set **Root Directory** to `backend`.
3. Select the Python runtime and set the environment variable `PYTHON_VERSION` to `3.13.2`.
4. Set the build command to `pip install -r requirements.txt`.
5. Set the start command to `uvicorn app:app --host 0.0.0.0 --port $PORT`.
6. Deploy. Copy the service URL, for example `https://your-api.onrender.com`.

Render runs service commands from its configured root directory, and its Python web services need to bind to `0.0.0.0` and the provided port. See [Render's FastAPI guide](https://render.com/docs/deploy-fastapi), [monorepo guide](https://render.com/docs/monorepo-support), and [Python version guide](https://render.com/docs/python-version).

### 2. Deploy the frontend on Vercel

1. In Vercel, add a new project and import this GitHub repository.
2. Set **Root Directory** to `frontend`. Keep the detected Next.js framework and default build settings.
3. Add the environment variable `NEXT_PUBLIC_API_URL` with the Render API URL, without a trailing slash (for example, `https://your-api.onrender.com`).
4. Deploy and copy the production frontend URL, for example `https://your-app.vercel.app`.

Vercel supports setting a monorepo project's root directory and automatically deploying from the connected Git repository. See [Vercel's monorepo guide](https://vercel.com/docs/monorepos) and [Git deployment guide](https://vercel.com/docs/git).

### 3. Allow the deployed frontend through API CORS

In Render, open the API service's environment settings and set `FRONTEND_ORIGINS` to the Vercel production origin, with no trailing slash (for example, `https://your-app.vercel.app`). For additional origins, separate them with commas. Save the change and redeploy the API.

The browser-visible API URL is configured in Vercel, while CORS origins are configured on Render. Redeploy the frontend after changing `NEXT_PUBLIC_API_URL`, because Next.js embeds `NEXT_PUBLIC_` variables into the client bundle at build time. See [Vercel's environment variable guide](https://vercel.com/docs/environment-variables).

### 4. Check the deployed apps

- Open the Render URL with `/docs` appended to check that the API starts.
- Open the Vercel URL, submit the form, and confirm it displays the estimate.
- If the browser reports a CORS error, make sure `FRONTEND_ORIGINS` exactly matches the Vercel origin, then redeploy the API.

## API

`POST /predict` accepts age, sex, chest pain type, resting blood pressure, cholesterol, fasting blood sugar, resting ECG, maximum heart rate, exercise angina, ST depression (`Oldpeak`), and ST slope. It returns the prediction label and estimated probabilities for both classes.

## GitHub notes

Commit `frontend/package-lock.json` and `backend/heart_disease_model.pkl`; both are needed for reproducible frontend installation and a runnable API. Do not commit virtual environments, dependency folders, build output, or local environment files. The root `.gitignore` excludes those generated and local files.
