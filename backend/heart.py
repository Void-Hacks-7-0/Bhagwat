# # from fastapi import APIRouter, HTTPException
# # from pydantic import BaseModel
# # import pandas as pd
# import joblib
# # import numpy as np

# # router = APIRouter(prefix="/heart", tags=["Smartwatch Heart AI"])

# # # -------------------------
# # # 1. Load the Models
# # # -------------------------
# # try:
# #     # Smartwatch risk model
# #     smartwatch_model = joblib.load("./models/smartwatch_model.pkl")
# # except:
# #     raise RuntimeError("Model file 'smartwatch_model.pkl' not found!")

# # try:
# #     # Heart disease model
# #     heart_disease_model = joblib.load("./models/heart_disease_model.pkl")
# # except:
# #     raise RuntimeError("Model file 'heart_disease_model.pkl' not found!")


# # # -------------------------
# # # 2. Request Schemas
# # # -------------------------
# # class SmartwatchInput(BaseModel):
# #     age: int
# #     sex: int
# #     cp: int
# #     trestbps: int
# #     thalach: int
# #     exang: int


# # class HeartDiseaseInput(BaseModel):
# #     age: int
# #     sex: int
# #     cp: int
# #     trestbps: int
# #     chol: int
# #     fbs: int
# #     restecg: int
# #     thalach: int
# #     exang: int
# #     oldpeak: float
# #     slope: int
# #     ca: int
# #     thal: int


# # # -------------------------
# # # 3. Smartwatch Prediction
# # # -------------------------
# # def analyze_smartwatch(data: SmartwatchInput):
# #     df = pd.DataFrame([[data.age, data.sex, data.cp, data.trestbps, data.thalach, data.exang]],
# #                       columns=['age', 'sex', 'cp', 'trestbps', 'thalach', 'exang'])
# #     pred = smartwatch_model.predict(df)[0]
# #     prob = smartwatch_model.predict_proba(df)[0][1] * 100
# #     return pred, prob


# # @router.post("/predict/smartwatch")
# # def predict_smartwatch(data: SmartwatchInput):
# #     try:
# #         result, confidence = analyze_smartwatch(data)
# #         return {
# #             "prediction": int(result),
# #             "confidence": round(confidence, 2),
# #             "status": "High Risk" if result == 1 else "Normal"
# #         }
# #     except Exception as e:
# #         raise HTTPException(status_code=500, detail=str(e))


# # # -------------------------
# # # 4. Heart Disease Prediction (New Route)
# # # -------------------------
# # @router.post("/predict/heartdisease")
# # def predict_heart_disease(data: HeartDiseaseInput):
# #     try:
# #         input_data = np.array([[
# #             data.age, data.sex, data.cp, data.trestbps, data.chol, data.fbs,
# #             data.restecg, data.thalach, data.exang, data.oldpeak, data.slope,
# #             data.ca, data.thal
# #         ]])
# #         prediction = heart_disease_model.predict(input_data)[0]
# #         probability = heart_disease_model.predict_proba(input_data)[0][1]

# #         return {
# #             "prediction": int(prediction),
# #             "result": "Heart Disease Detected" if prediction == 1 else "No Heart Disease",
# #             "risk_probability": round(float(probability), 3)
# #         }

# #     except Exception as e:
# #         raise HTTPException(status_code=500, detail=str(e))

# from fastapi import APIRouter, HTTPException, UploadFile, File
# from pydantic import BaseModel
# import numpy as np
# import re
# from pypdf import PdfReader
# import io

# # Define your input model (Keeping it for reference/validation)
# class HeartDiseaseInput(BaseModel):
#     age: int
#     sex: int
#     cp: int
#     trestbps: int
#     chol: int
#     fbs: int
#     restecg: int
#     thalach: int
#     exang: int
#     oldpeak: float
#     slope: int
#     ca: int
#     thal: int

# router = APIRouter()

# # Mock model for context (Replace with your actual loaded model)
# heart_disease_model = joblib.load("./models/heart_disease_model.pkl") 

# # ---------------------------------------------------------
# # Helper: Extract Data from Text
# # ---------------------------------------------------------
# def parse_medical_report(text: str) -> HeartDiseaseInput:
#     """
#     Parses raw PDF text to find heart disease parameters.
#     Uses Regex to find patterns like 'Age: 50' or 'Cholesterol: 240'.
#     """
#     text = text.lower() # Normalize to lower case for easier searching

#     # Helper to find value by patterns
#     def extract(patterns, default=0):
#         for pattern in patterns:
#             match = re.search(pattern, text)
#             if match:
#                 return float(match.group(1))
#         return default

#     try:
#         # Define patterns for each field based on likely PDF text labels
#         data = {
#             "age": int(extract([r"age[:\s]+(\d+)", r"(\d+)\s+years old"])),
#             "sex": int(extract([r"sex[:\s]+(\d+)", r"gender[:\s]+(\d+)"], default=1)), # Assuming 1 (Male) if not found
#             "cp": int(extract([r"chest pain type[:\s]+(\d+)", r"cp[:\s]+(\d+)"], default=0)),
#             "trestbps": int(extract([r"resting blood pressure[:\s]+(\d+)", r"trestbps[:\s]+(\d+)", r"bp[:\s]+(\d+)"], default=120)),
#             "chol": int(extract([r"serum cholesterol[:\s]+(\d+)", r"cholesterol[:\s]+(\d+)", r"chol[:\s]+(\d+)"], default=200)),
#             "fbs": int(extract([r"fasting blood sugar[:\s]+(\d+)", r"fbs[:\s]+(\d+)"], default=0)),
#             "restecg": int(extract([r"resting electrocardiographic[:\s]+(\d+)", r"restecg[:\s]+(\d+)"], default=0)),
#             "thalach": int(extract([r"maximum heart rate[:\s]+(\d+)", r"thalach[:\s]+(\d+)"], default=150)),
#             "exang": int(extract([r"exercise induced angina[:\s]+(\d+)", r"exang[:\s]+(\d+)"], default=0)),
#             "oldpeak": float(extract([r"oldpeak[:\s]+([\d\.]+)", r"st depression[:\s]+([\d\.]+)"], default=0.0)),
#             "slope": int(extract([r"slope[:\s]+(\d+)"], default=1)),
#             "ca": int(extract([r"major vessels[:\s]+(\d+)", r"ca[:\s]+(\d+)"], default=0)),
#             "thal": int(extract([r"thalassemia[:\s]+(\d+)", r"thal[:\s]+(\d+)"], default=2)),
#         }
        
#         return HeartDiseaseInput(**data)
    
#     except Exception as e:
#         print(f"Parsing Error: {e}")
#         # In a real app, you might want to return an error if critical fields are missing
#         # For now, we return defaults via the Regex helper logic
#         raise ValueError("Could not parse report data correctly.")

# # ---------------------------------------------------------
# # Route: Predict from PDF
# # ---------------------------------------------------------
# @router.post("/heart/predict/heartdisease/report")
# async def predict_heart_disease_from_report(file: UploadFile = File(...)):
#     if not file.filename.endswith(".pdf"):
#         raise HTTPException(status_code=400, detail="File must be a PDF")

#     try:
#         # 1. Read PDF Content
#         content = await file.read()
#         pdf_file = io.BytesIO(content)
#         reader = PdfReader(pdf_file)
        
#         extracted_text = ""
#         for page in reader.pages:
#             extracted_text += page.extract_text() or ""
            
#         print(f"Extracted Text Preview: {extracted_text[:200]}") # Debugging

#         # 2. Parse Text into Structured Data
#         input_data_obj = parse_medical_report(extracted_text)
        
#         # 3. Prepare Data for Model (Same logic as your original route)
#         model_input = np.array([[
#             input_data_obj.age, input_data_obj.sex, input_data_obj.cp, 
#             input_data_obj.trestbps, input_data_obj.chol, input_data_obj.fbs,
#             input_data_obj.restecg, input_data_obj.thalach, input_data_obj.exang, 
#             input_data_obj.oldpeak, input_data_obj.slope,
#             input_data_obj.ca, input_data_obj.thal
#         ]])

#         # 4. Predict
#         prediction = heart_disease_model.predict(model_input)[0]
#         probability = heart_disease_model.predict_proba(model_input)[0][1]

#         return {
#             "prediction": int(prediction),
#             "result": "Heart Disease Detected" if prediction == 1 else "No Heart Disease",
#             "risk_probability": round(float(probability), 3),
#             "extracted_data": input_data_obj.dict() # Return what we extracted for verification
#         }

#     except ValueError as ve:
#         raise HTTPException(status_code=400, detail=f"Data Extraction Failed: {str(ve)}")
#     except Exception as e:
#         raise HTTPException(status_code=500, detail=str(e))
from fastapi import APIRouter, HTTPException, UploadFile, File
from pydantic import BaseModel
import pandas as pd
import joblib
import numpy as np
import re
from pypdf import PdfReader
import io

router = APIRouter()

# -------------------------
# 1. Load the Models
# -------------------------
try:
    # Smartwatch risk model
    smartwatch_model = joblib.load("./models/smartwatch_model.pkl")
    # Heart disease model
    heart_disease_model = joblib.load("./models/heart_disease_model.pkl")
except Exception as e:
    # In production, logging this error is better than printing
    print(f"Error loading models: {e}")
    # We continue so the server starts, but endpoints might fail if called

# -------------------------
# 2. Request Schemas
# -------------------------
class SmartwatchInput(BaseModel):
    age: int
    sex: int
    cp: int
    trestbps: int
    thalach: int
    exang: int

class HeartDiseaseInput(BaseModel):
    age: int
    sex: int
    cp: int
    trestbps: int
    chol: int
    fbs: int
    restecg: int
    thalach: int
    exang: int
    oldpeak: float
    slope: int
    ca: int
    thal: int

# ---------------------------------------------------------
# 3. Helper: Extract Data from Text (PDF)
# ---------------------------------------------------------
def parse_medical_report(text: str) -> HeartDiseaseInput:
    """
    Parses raw PDF text to find heart disease parameters using Regex.
    """
    text = text.lower()
    def extract(patterns, default=0):
        for pattern in patterns:
            match = re.search(pattern, text)
            if match:
                return float(match.group(1))
        return default

    try:
        data = {
            "age": int(extract([r"age[:\s]+(\d+)", r"(\d+)\s+years old"])),
            "sex": int(extract([r"sex[:\s]+(\d+)", r"gender[:\s]+(\d+)"], default=1)),
            "cp": int(extract([r"chest pain type[:\s]+(\d+)", r"cp[:\s]+(\d+)"], default=0)),
            "trestbps": int(extract([r"resting blood pressure[:\s]+(\d+)", r"trestbps[:\s]+(\d+)", r"bp[:\s]+(\d+)"], default=120)),
            "chol": int(extract([r"serum cholesterol[:\s]+(\d+)", r"cholesterol[:\s]+(\d+)", r"chol[:\s]+(\d+)"], default=200)),
            "fbs": int(extract([r"fasting blood sugar[:\s]+(\d+)", r"fbs[:\s]+(\d+)"], default=0)),
            "restecg": int(extract([r"resting electrocardiographic[:\s]+(\d+)", r"restecg[:\s]+(\d+)"], default=0)),
            "thalach": int(extract([r"maximum heart rate[:\s]+(\d+)", r"thalach[:\s]+(\d+)"], default=150)),
            "exang": int(extract([r"exercise induced angina[:\s]+(\d+)", r"exang[:\s]+(\d+)"], default=0)),
            "oldpeak": float(extract([r"oldpeak[:\s]+([\d\.]+)", r"st depression[:\s]+([\d\.]+)"], default=0.0)),
            "slope": int(extract([r"slope[:\s]+(\d+)"], default=1)),
            "ca": int(extract([r"major vessels[:\s]+(\d+)", r"ca[:\s]+(\d+)"], default=0)),
            "thal": int(extract([r"thalassemia[:\s]+(\d+)", r"thal[:\s]+(\d+)"], default=2)),
        }
        return HeartDiseaseInput(**data)
    except Exception as e:
        print(f"Parsing Error: {e}")
        raise ValueError("Could not parse report data correctly.")

# -------------------------
# 4. Endpoints
# -------------------------

# --- Smartwatch Prediction ---
@router.post("/heart/predict/smartwatch")
def predict_smartwatch(data: SmartwatchInput):
    try:
        # Create DataFrame expected by the model
        df = pd.DataFrame([[data.age, data.sex, data.cp, data.trestbps, data.thalach, data.exang]],
                          columns=['age', 'sex', 'cp', 'trestbps', 'thalach', 'exang'])
        
        pred = smartwatch_model.predict(df)[0]
        prob = smartwatch_model.predict_proba(df)[0][1] # Probability of class 1

        return {
            "prediction": int(pred),
            "confidence": round(prob * 100, 2), # Convert to percentage
            "status": "High Risk" if pred == 1 else "Normal",
            "result": "High Risk" if pred == 1 else "Normal" # specific key for frontend
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# --- Manual Heart Disease Prediction ---
@router.post("/heart/predict/heartdisease")
def predict_heart_disease(data: HeartDiseaseInput):
    try:
        input_data = np.array([[
            data.age, data.sex, data.cp, data.trestbps, data.chol, data.fbs,
            data.restecg, data.thalach, data.exang, data.oldpeak, data.slope,
            data.ca, data.thal
        ]])
        prediction = heart_disease_model.predict(input_data)[0]
        probability = heart_disease_model.predict_proba(input_data)[0][1]

        return {
            "prediction": int(prediction),
            "result": "Heart Disease Detected" if prediction == 1 else "No Heart Disease",
            "risk_probability": round(float(probability), 3)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# --- PDF Report Prediction ---
@router.post("/heart/predict/heartdisease/report")
async def predict_heart_disease_from_report(file: UploadFile = File(...)):
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="File must be a PDF")

    try:
        content = await file.read()
        pdf_file = io.BytesIO(content)
        reader = PdfReader(pdf_file)
        
        extracted_text = ""
        for page in reader.pages:
            extracted_text += page.extract_text() or ""
            
        input_data_obj = parse_medical_report(extracted_text)
        
        # Re-use manual logic
        input_data = np.array([[
            input_data_obj.age, input_data_obj.sex, input_data_obj.cp, 
            input_data_obj.trestbps, input_data_obj.chol, input_data_obj.fbs,
            input_data_obj.restecg, input_data_obj.thalach, input_data_obj.exang, 
            input_data_obj.oldpeak, input_data_obj.slope,
            input_data_obj.ca, input_data_obj.thal
        ]])

        prediction = heart_disease_model.predict(input_data)[0]
        probability = heart_disease_model.predict_proba(input_data)[0][1]

        return {
            "prediction": int(prediction),
            "result": "Heart Disease Detected" if prediction == 1 else "No Heart Disease",
            "risk_probability": round(float(probability), 3),
            "extracted_data": input_data_obj.dict()
        }

    except ValueError as ve:
        raise HTTPException(status_code=400, detail=f"Data Extraction Failed: {str(ve)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))