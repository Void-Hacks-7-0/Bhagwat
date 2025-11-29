# ai.py
# Contains only pure functions with NO imports

speech_model = None
diabetes_model = None
mri_model = None
asr_model = None
MRI_CLASSES = ["Mild Demented", "Moderate Demented", "Non Demented", "Very Mild Demented"]
MRI_IMG_SIZE = 128
DIABETES_COLS = []


def init_models(speech, diabetes, mri, asr, diabetes_cols, mri_size):
    global speech_model, diabetes_model, mri_model, asr_model, DIABETES_COLS, MRI_IMG_SIZE
    speech_model = speech
    diabetes_model = diabetes
    mri_model = mri
    asr_model = asr
    DIABETES_COLS = diabetes_cols
    MRI_IMG_SIZE = mri_size


def extract_speech_features(text, age, mmse, re, pd):
    words = text.split()
    num_utt = max(1, len(re.split(r"[.!?]", text)) - 1)
    word_cnt = len(words)
    unique = len(set(words))
    ttr = unique / word_cnt if word_cnt else 0

    feats = {
        "num_utt": num_utt,
        "age": age,
        "mmse": mmse,
        "word_count": word_cnt,
        "unique_words": unique,
        "ttr": ttr,
        "count_UNK": len(re.findall(r"\bunk\b", text.lower())),
        "count_PAR": len(re.findall(r"\bpar\b", text.lower())),
        "count_uh": len(re.findall(r"\buh\b", text.lower())),
        "count_um": len(re.findall(r"\bum\b", text.lower()))
    }

    cols = [
        "num_utt", "age", "mmse", "word_count", "unique_words", "ttr",
        "count_UNK", "count_PAR", "count_uh", "count_um"
    ]

    return pd.DataFrame([feats], columns=cols)


def transcribe_audio(audio_bytes, asr_model, uuid, os):
    filename = f"temp_{uuid.uuid4()}.wav"
    with open(filename, "wb") as f:
        f.write(audio_bytes)

    try:
        result = asr_model.transcribe(filename)["text"]
        return result
    finally:
        os.remove(filename)


def preprocess_mri(img_bytes, Image, io, np):
    img = Image.open(io.BytesIO(img_bytes)).convert("RGB")
    img = img.resize((MRI_IMG_SIZE, MRI_IMG_SIZE))
    arr = np.array(img) / 255.0
    return np.expand_dims(arr, axis=0)


def predict_speech(audio_bytes, age, mmse, uuid, os, re, pd):
    text = transcribe_audio(audio_bytes, asr_model, uuid, os)
    df = extract_speech_features(text, age, mmse, re, pd)

    pred = speech_model.predict(df)[0]
    prob = float(speech_model.predict_proba(df)[0][1])

    return {
        "transcript": text,
        "prediction": "Dementia Risk" if pred else "Healthy Speech",
        "probability": prob,
        "features": df.to_dict(orient="records")[0]
    }


def predict_diabetes(data, pd):
    df = pd.DataFrame(0, index=[0], columns=DIABETES_COLS)

    for k, v in data.items():
        col = k if k in df.columns else None
        if col:
            df[col] = v

    # One-hot fix
    g = data.get("gender")
    if g == "Male":
        df["gender_Male"] = 1
    elif g == "Other":
        df["gender_Other"] = 1

    sm = f"smoking_history_{data.get('smoking_history')}"
    if sm in df.columns:
        df[sm] = 1

    prob = diabetes_model.predict_proba(df)[0][1]

    return {
        "risk_score": float(prob),
        "prediction": "Diabetes" if prob >= 0.5 else "No Diabetes",
        "inputs": df.to_dict(orient="records")[0]
    }


def predict_mri(img_bytes, Image, io, np):
    processed = preprocess_mri(img_bytes, Image, io, np)
    preds = mri_model.predict(processed)
    idx = int(np.argmax(preds[0]))
    conf = float(np.max(preds[0]))

    return {
        "prediction": MRI_CLASSES[idx],
        "confidence": conf,
        "probabilities": {MRI_CLASSES[i]: float(preds[0][i]) for i in range(len(MRI_CLASSES))}
    }
def extract_diabetes_from_text(text, re):
    """
    Parses raw text to find Diabetes parameters using Regex.
    Takes 're' module as an argument.
    """
    text = text.lower()

    def extract(patterns, default=0):
        for pattern in patterns:
            match = re.search(pattern, text)
            if match:
                return float(match.group(1))
        return default

    # Extraction Logic
    # Defaults are set to safe values; user can edit in UI if extraction fails
    data = {
        "age": int(extract([r"age[:\s]+(\d+)", r"(\d+)\s+years old"], default=30)),
        "bmi": float(extract([r"bmi[:\s]+([\d\.]+)", r"body mass index[:\s]+([\d\.]+)"], default=25.0)),
        "HbA1c_level": float(extract([r"hba1c[:\s]+([\d\.]+)", r"hemoglobin a1c[:\s]+([\d\.]+)"], default=5.5)),
        "blood_glucose_level": int(extract([r"blood glucose[:\s]+(\d+)", r"glucose[:\s]+(\d+)", r"fbs[:\s]+(\d+)"], default=100)),
        
        # Gender detection
        "gender": "Male" if re.search(r"\b(male|man|mr\.)\b", text) else "Female",
        
        # Binary/Category defaults (difficult to extract reliably from simple regex)
        "hypertension": 0,
        "heart_disease": 0,
        "smoking_history": "never"
    }

    return data