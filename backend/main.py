from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from fastapi.responses import Response
from heart import router as heart_router
from alzheimer_system import AlzheimerSystem
from analyze_results import PatientReportAnalyzer
import joblib
import gemini_service
import ai
import pandas as pd
import numpy as np
import tensorflow as tf
from PIL import Image
import io
import os
import re
import uuid
from pypdf import PdfReader
import whisper
from auth import router as auth_router
from ai import (
    init_models,
    predict_speech,
    predict_diabetes,
    predict_mri
)

app = FastAPI()

# ---------------------------- CORS FIX ----------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
# ------------------------------------------------------------------

app.include_router(auth_router)
app.include_router(heart_router)

speech_model = joblib.load("./models/alz_model.pkl") if os.path.exists("./models/alz_model.pkl") else None
diabetes_model = joblib.load("./models/diabetes_model.joblib") if os.path.exists("./models/diabetes_model.joblib") else None

mri_model = tf.keras.models.load_model("./models/alzheimer_model.h5") if os.path.exists("./models/alzheimer_model.h5") else None
asr_model = whisper.load_model("base")

DIABETES_COLS = [
    'age', 'hypertension', 'heart_disease', 'bmi', 'HbA1c_level',
    'blood_glucose_level', 'gender_Male', 'gender_Other',
    'smoking_history_current', 'smoking_history_ever',
    'smoking_history_former', 'smoking_history_never',
    'smoking_history_No Info', 'smoking_history_not current'
]

MRI_IMG_SIZE = mri_model.input_shape[1] if mri_model else 128

init_models(
    speech=speech_model,
    diabetes=diabetes_model,
    mri=mri_model,
    asr=asr_model,
    diabetes_cols=DIABETES_COLS,
    mri_size=MRI_IMG_SIZE
)


class DiabetesInput(BaseModel):
    age: float
    hypertension: int
    heart_disease: int
    bmi: float
    HbA1c_level: float
    blood_glucose_level: float
    gender: str
    smoking_history: str


alz_system = AlzheimerSystem()

@app.post("/predict/diabetes/report")
async def predict_diabetes_report(file: UploadFile = File(...)):
    """
    1. Uploads PDF
    2. Extracts text using pypdf
    3. Parses text using ai.extract_diabetes_from_text
    4. Predicts using ai.predict_diabetes
    """
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="File must be a PDF")

    try:
        # 1. Read PDF Content
        content = await file.read()
        pdf_file = io.BytesIO(content)
        reader = PdfReader(pdf_file)
        
        # 2. Extract Text
        extracted_text = ""
        for page in reader.pages:
            extracted_text += page.extract_text() or ""

        # 3. Parse Data (Passing 're' module to pure function)
        extracted_data = ai.extract_diabetes_from_text(extracted_text, re)
        
        # 4. Predict (Passing 'pd' module to pure function)
        # Note: We pass the extracted_data dictionary directly
        result = ai.predict_diabetes(extracted_data, pd)
        
        return result

    except Exception as e:
        print(f"Error processing PDF: {e}")
        raise HTTPException(status_code=500, detail="Failed to process diabetes report")

@app.post("/alz/video-system/start")
async def start_video_system():
    started = alz_system.start()
    return {"status": "Already running" if not started else "Alzheimer emotional test started"}


@app.post("/alz/video-system/stop")
async def stop_video_system():
    alz_system.stop()
    report = alz_system.generate_report()
    if report is None:
        raise HTTPException(400, "No emotional data recorded")
    return {"status": "success", "report": report}

@app.post("/alz/video-system/frame")
async def video_system_frame(frame: UploadFile = File(...)):
    if not alz_system.is_running:
        return {"status": "not running"}
    
    contents = await frame.read()
    alz_system.analyze_frame(contents)
    
    return {"status": "frame processed"}


@app.get("/report/analysis")
def get_report_analysis():
    csv_file = "patient_report.csv"
    if not os.path.exists(csv_file):
        raise HTTPException(404, "No patient report found.")
    analyzer = PatientReportAnalyzer(csv_file)
    return analyzer.get_summary_metrics()


@app.get("/report/graph")
def get_report_graph():
    csv_file = "patient_report.csv"
    if not os.path.exists(csv_file):
        raise HTTPException(404, "No patient report found.")
    analyzer = PatientReportAnalyzer(csv_file)
    img_buffer = analyzer.generate_graph_buffer()
    return Response(content=img_buffer.getvalue(), media_type="image/png")


@app.post("/predict/speech")
async def speech_route(audio: UploadFile = File(...), age: int = Form(...), mmse: float = Form(...)):
    return predict_speech(await audio.read(), age, mmse, uuid, os, re, pd)


@app.post("/predict/diabetes")
async def diabetes_route(data: DiabetesInput):
    return predict_diabetes(data.dict(), pd)


@app.post("/predict/mri")
async def mri_route(file: UploadFile = File(...)):
    return predict_mri(await file.read(), Image, io, np)

class AdviceRequest(BaseModel):
    inputs: dict      # The 'inputs' object returned from your prediction
    prediction: str   # "Diabetes" or "No Diabetes"

@app.post("/predict/diabetes/advice")
async def get_wellness_advice(data: AdviceRequest):
    """
    Takes the prediction result and asks Gemini for a diet/workout plan.
    """
    try:
        # Call the function in gemini_service.py
        plan = gemini_service.generate_wellness_plan(data.inputs, data.prediction)
        
        return {
            "markdown_plan": plan
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))