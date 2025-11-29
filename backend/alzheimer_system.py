import cv2
import time
import pandas as pd
from fer.fer import FER
import numpy as np

OUTPUT_FILE = "patient_report.csv"


class AlzheimerSystem:
    def __init__(self):
        self.detector = FER(mtcnn=True)
        self.is_running = False
        self.emotion_data = []

    def start(self):
        """Start system"""
        if self.is_running:
            return False  # Already running

        self.is_running = True
        self.emotion_data = []
        return True

    def stop(self):
        """Stop system"""
        self.is_running = False

    def analyze_frame(self, frame_bytes):
        """Analyze a single frame for emotions"""
        if not self.is_running:
            return

        # Decode the image
        nparr = np.frombuffer(frame_bytes, np.uint8)
        frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

        if frame is None:
            return

        emotion = "No Face"
        score = 0.0
        
        try:
            # Analyze emotion
            result = self.detector.top_emotion(frame)

            if result:
                emotion, score = result
        except ValueError:
            # This can happen if no face is detected in the frame
            pass

        self.emotion_data.append({
            "Time": time.time(),
            "Emotion": emotion,
            "Intensity": score
        })

    def generate_report(self):
        if not self.emotion_data:
            return None

        df = pd.DataFrame(self.emotion_data)
        df.to_csv(OUTPUT_FILE, index=False)

        total = len(df)
        neutral = len(df[df["Emotion"] == "neutral"])
        apathy_score = (neutral / total) * 100 if total > 0 else 0

        return {
            "frames_analyzed": total,
            "apathy_score": round(apathy_score, 2),
            "report_file": OUTPUT_FILE,
            "status": "High apathy detected" if apathy_score > 70 else "Normal emotional response"
        }
