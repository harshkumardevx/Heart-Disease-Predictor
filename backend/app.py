import os

import joblib
import pandas as pd

from fastapi import FastAPI

app = FastAPI()

# Load saved artifacts
artifacts = joblib.load("heart_disease_model.pkl")

model = artifacts['model']
scaler = artifacts['scaler']
features = artifacts['features']


@app.get("/")
def home():
    return {"message": "Heart Disease Prediction API is running"}


from pydantic import BaseModel

# Input data structure
class PatientData(BaseModel):
    Age: int
    Sex: str
    ChestPainType: str
    RestingBP: float
    Cholesterol: float
    FastingBS: int
    RestingECG: str
    MaxHR: int
    ExerciseAngina: str
    Oldpeak: float
    ST_Slope: str



@app.post("/predict")
def predict(data: PatientData):

    # Convert input into dictionary
    patient_data = data.model_dump()

    # Convert dictionary into DataFrame
    input_df = pd.DataFrame([patient_data])

    # One-Hot Encoding
    input_df = pd.get_dummies(input_df, dtype=int)

    # Match training features and their order
    input_df = input_df.reindex(
        columns=features,
        fill_value=0
    )

    # Feature scaling
    input_scaled = scaler.transform(input_df)

    # Prediction
    prediction = model.predict(input_scaled)[0]

    # Probability
    probability = model.predict_proba(input_scaled)[0]

    return {
        "prediction": int(prediction),
        "result": (
            "Heart Disease Detected"
            if prediction == 1
            else "No Heart Disease Detected"
        ),
        "probability": {
            "no_disease": round(float(probability[0]), 4),
            "disease": round(float(probability[1]), 4)
        }
    }

from fastapi.middleware.cors import CORSMiddleware

allowed_origins = [
    origin.strip()
    for origin in os.getenv("FRONTEND_ORIGINS", "http://localhost:3000").split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)
