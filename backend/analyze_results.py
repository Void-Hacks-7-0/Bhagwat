import pandas as pd
import matplotlib
matplotlib.use('Agg')  # Important for server side plotting (prevents GUI errors)
import matplotlib.pyplot as plt
import seaborn as sns
import io

class PatientReportAnalyzer:
    def __init__(self, file_path: str):
        """
        Initialize the analyzer with the path to the CSV file.
        """
        try:
            self.df = pd.read_csv(file_path)
            if self.df.empty:
                raise ValueError("The report file is empty.")
            
            # Preprocess Time (Start from 0 seconds)
            start_time = self.df['Time'].iloc[0]
            self.df['Seconds'] = self.df['Time'] - start_time
            
        except FileNotFoundError:
            raise FileNotFoundError(f"Could not find '{file_path}'.")

    def get_summary_metrics(self) -> dict:
        """
        Calculates statistics and generates the clinical interpretation.
        Returns a dictionary.
        """
        total_frames = len(self.df)
        if total_frames == 0:
            return {"error": "No data available"}

        neutral_frames = len(self.df[self.df['Emotion'] == 'neutral'])
        apathy_score = (neutral_frames / total_frames) * 100
        duration = self.df['Seconds'].iloc[-1]

        # Clinical Interpretation Logic
        if apathy_score > 70:
            status = "HIGH RISK (High Apathy)"
            recommendation = "Patient remained Neutral for >70% of session. Strong indicator of Apathy common in early Alzheimer's."
        elif apathy_score > 40:
            status = "MODERATE RISK (Blunted Affect)"
            recommendation = "Patient showed some reaction, but emotional affect was blunted."
        else:
            status = "NORMAL (Healthy Responsiveness)"
            recommendation = "Patient reacted frequently and appropriately to the stimulus."

        return {
            "total_duration_seconds": round(duration, 2),
            "apathy_score_percent": round(apathy_score, 2),
            "clinical_status": status,
            "recommendation": recommendation,
            "total_frames_analyzed": total_frames
        }

    def generate_graph_buffer(self):
        """
        Generates the matplotlib figure and saves it to a BytesIO buffer.
        Returns the buffer (to be sent as an image response).
        """
        plt.figure(figsize=(12, 8))

        # --- Plot 1: Timeline ---
        emotion_map = {'neutral': 0, 'happy': 1, 'surprise': 0.5, 'sad': -1, 'angry': -1, 'fear': -1, 'disgust': -1}
        self.df['Emotion_Value'] = self.df['Emotion'].map(emotion_map).fillna(0)

        plt.subplot(2, 1, 1)
        plt.plot(self.df['Seconds'], self.df['Emotion_Value'], color='purple', linewidth=1)
        plt.fill_between(self.df['Seconds'], self.df['Emotion_Value'], color='purple', alpha=0.1)
        plt.yticks([-1, 0, 1], ['Negative', 'Neutral', 'Positive'])
        plt.axhline(0, color='gray', linestyle='--', alpha=0.5)
        
        # Get score for title
        metrics = self.get_summary_metrics()
        plt.title(f"Patient Emotional Reactivity Trace (Apathy Score: {metrics['apathy_score_percent']}%)")
        plt.ylabel("Emotion Valence")
        plt.xlabel("Time (seconds)")

        # --- Plot 2: Pie Chart ---
        plt.subplot(2, 1, 2)
        emotion_counts = self.df['Emotion'].value_counts()
        if not emotion_counts.empty:
            plt.pie(emotion_counts, labels=emotion_counts.index, autopct='%1.1f%%', colors=sns.color_palette('pastel'))
            plt.title("Distribution of Detected Emotions")
        else:
            plt.text(0.5, 0.5, "No Emotions Detected", ha='center')

        plt.tight_layout()

        # Save to memory buffer instead of file
        buf = io.BytesIO()
        plt.savefig(buf, format='png')
        buf.seek(0)
        plt.close() # Close plot to free memory
        
        return buf