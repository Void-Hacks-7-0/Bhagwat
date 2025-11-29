import google.generativeai as genai
import os
from dotenv import load_dotenv

# Load environment variables (Create a .env file with your key)
load_dotenv()

# Or paste key directly here for testing: "AIzaSy..."
API_KEY = os.getenv("GEMINI_API_KEY") 
API_KEY="AIzaSyB8KJF8htqq7Q6Ozx2MqXW9Rq04o6grx_M"
genai.configure(api_key=API_KEY)

def generate_wellness_plan(patient_data: dict, prediction: str):
    """
    Sends patient data to Gemini 1.5 Flash to generate a personalized plan.
    """
    try:
        model = genai.GenerativeModel('gemini-1.5-flash')
        
        # Construct a clear prompt for the AI
        prompt = f"""
        Act as a professional nutritionist and fitness coach.
        
        Patient Profile:
        - Age: {patient_data.get('age')}
        - Gender: {patient_data.get('gender')}
        - BMI: {patient_data.get('bmi')}
        - Glucose Level: {patient_data.get('blood_glucose_level')} mg/dL
        - HbA1c: {patient_data.get('HbA1c_level')}%
        - Smoking History: {patient_data.get('smoking_history')}
        
        AI Diagnosis: {prediction} (Risk Score: {patient_data.get('risk_score', 'N/A')})

        Based on this, generate a concise, personalized wellness plan in Markdown format with these 3 sections:
        1. 🥗 **Diet Plan**: Brief suggestions for Breakfast, Lunch, and Dinner specific to their glucose/BMI.
        2. 🏋️ **Exercise Recommendation**: Safe activities based on their age and BMI.
        3. 🧘 **Mindfulness**: A specific meditation or stress management tip.
        
        Keep the tone encouraging but medical. Do not add conversational filler.
        """

        response = model.generate_content(prompt)
        return response.text

    except Exception as e:
        print(f"Gemini Error: {e}")
        return "Unable to generate AI recommendations at this time. Please focus on maintaining a balanced diet and regular walking."
    