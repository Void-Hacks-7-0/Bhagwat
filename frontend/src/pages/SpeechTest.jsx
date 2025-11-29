import React, { useState, useRef } from "react";
import { FaMicrophone, FaStop, FaBrain } from "react-icons/fa";
import axios from "axios";

const SpeechTest = () => {
  const [recording, setRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [result, setResult] = useState(null);

  const [age, setAge] = useState("");
  const [mmse, setMmse] = useState("");
  const mediaRecorderRef = useRef(null);
  const chunks = useRef([]);

  const startRecording = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

    mediaRecorderRef.current = new MediaRecorder(stream);
    chunks.current = [];

    mediaRecorderRef.current.ondataavailable = (e) => {
      chunks.current.push(e.data);
    };

    mediaRecorderRef.current.onstop = () => {
      const blob = new Blob(chunks.current, { type: "audio/webm" });
      setAudioBlob(blob);
    };

    mediaRecorderRef.current.start();
    setRecording(true);
  };

  const stopRecording = () => {
    mediaRecorderRef.current.stop();
    setRecording(false);
  };

  const submitTest = async () => {
    if (!audioBlob) return alert("Please record audio first");

    const formData = new FormData();
    formData.append("audio", audioBlob, "speech.webm");
    formData.append("age", age);
    formData.append("mmse", mmse);

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/predict/speech",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      setResult(response.data);
    } catch (error) {
      console.error(error);
      alert("Error processing speech");
    }
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-extrabold text-gray-900 mb-6 flex items-center gap-3">
        <FaBrain className="text-indigo-600" /> Speech Cognitive Test
      </h1>

      {/* FORM */}
      <div className="bg-white p-6 rounded-xl shadow-lg mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <input
            type="number"
            placeholder="Age"
            className="p-3 border rounded-lg"
            value={age}
            onChange={(e) => setAge(e.target.value)}
          />

          <input
            type="number"
            placeholder="MMSE Score"
            className="p-3 border rounded-lg"
            value={mmse}
            onChange={(e) => setMmse(e.target.value)}
          />
        </div>

        {/* RECORD */}
        {!recording ? (
          <button
            onClick={startRecording}
            className="bg-indigo-600 text-white px-6 py-3 rounded-lg flex items-center gap-2 shadow-lg"
          >
            <FaMicrophone /> Start Recording
          </button>
        ) : (
          <button
            onClick={stopRecording}
            className="bg-red-600 text-white px-6 py-3 rounded-lg flex items-center gap-2 shadow-lg"
          >
            <FaStop /> Stop Recording
          </button>
        )}

        {/* SUBMIT */}
        <button
          onClick={submitTest}
          className="mt-4 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg"
        >
          Submit Speech Test
        </button>
      </div>

      {/* RESULTS */}
      {result && (
        <div className="bg-white p-6 rounded-xl shadow-lg mt-6">
          <h2 className="text-xl font-bold mb-3">Speech Analysis Result</h2>

          <p>
            <b>Transcript:</b> {result.transcript}
          </p>
          <p>
            <b>Prediction:</b> {result.prediction}
          </p>
          <p>
            <b>Probability:</b> {(result.probability * 100).toFixed(2)}%
          </p>
        </div>
      )}
    </div>
  );
};

export default SpeechTest;
