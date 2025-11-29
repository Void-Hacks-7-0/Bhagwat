import React, { useState, useRef , useEffect} from "react";
import axios from "axios";
import happyVideo from './../assets/happy_clip.mp4'
import {
  FaBrain,
  FaCalendarCheck,
  FaHistory,
  FaMicrophone,
  FaStop,
  FaImage,
  FaArrowDown,
} from "react-icons/fa";

import { useAppContext } from "./../../context/AppContext";

// Empty test list
const testResults = [];

/* ======================================================
   SPEECH TEST MODAL
====================================================== */
const SpeechTestModal = ({ close, onResult }) => {
  const { backendUrl } = useAppContext();

  const [recording, setRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  const [age, setAge] = useState("");
  const [mmse, setMmse] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  // Start recording
  const startRecording = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

    mediaRecorderRef.current = new MediaRecorder(stream);
    chunksRef.current = [];

    mediaRecorderRef.current.ondataavailable = (e) => {
      chunksRef.current.push(e.data);
    };

    mediaRecorderRef.current.onstop = () => {
      const audio = new Blob(chunksRef.current, { type: "audio/webm" });
      setAudioBlob(audio);
    };

    mediaRecorderRef.current.start();
    setRecording(true);
  };

  // Stop recording
  const stopRecording = () => {
    mediaRecorderRef.current.stop();
    setRecording(false);
  };

  // Submit audio to backend
const handleSubmit = async (e) => {
  e.preventDefault();

  if (!audioBlob) {
    alert("Please record audio before submitting.");
    return;
  }

  const form = new FormData();
  form.append("audio", audioBlob, "speech.webm");
  form.append("age", age);
  form.append("mmse", mmse);

  try {
    setLoading(true);

    const res = await axios.post(`${backendUrl}/predict/speech`, form, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    setResult(res.data);
    onResult(res.data);

  } catch (err) {
    console.error(err);
    alert("Speech analysis failed.");
  } finally {
    setLoading(false);
  }
};


  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex justify-center items-center p-4 z-50">
      <div className="bg-white p-6 rounded-xl shadow-xl w-full max-w-xl">
        <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <FaMicrophone className="text-indigo-600" /> Speech Test
        </h2>

        {result ? (
          <div>
            <p className="text-gray-800 font-semibold mb-2">
              <span className="font-bold">Prediction:</span> {result.prediction}
            </p>

            <p className="text-gray-700 mb-2">
              <span className="font-bold">Probability:</span>{" "}
              {(result.probability * 100).toFixed(2)}%
            </p>

            <p className="text-gray-700 mb-2">
              <span className="font-bold">Transcript:</span> {result.transcript}
            </p>

            <button
              onClick={close}
              className="mt-4 w-full bg-indigo-600 text-white py-2 rounded-lg"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {!recording ? (
              <button
                type="button"
                onClick={startRecording}
                className="w-full bg-indigo-600 text-white py-3 rounded-lg flex items-center justify-center gap-2"
              >
                <FaMicrophone /> Start Recording
              </button>
            ) : (
              <button
                type="button"
                onClick={stopRecording}
                className="w-full bg-red-600 text-white py-3 rounded-lg flex items-center justify-center gap-2"
              >
                <FaStop /> Stop Recording
              </button>
            )}

            <input
              type="number"
              placeholder="Age"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="w-full border p-2 rounded"
              required
            />

            <input
              type="number"
              placeholder="MMSE Score"
              value={mmse}
              onChange={(e) => setMmse(e.target.value)}
              className="w-full border p-2 rounded"
              required
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-600 text-white py-2 rounded-lg"
            >
              {loading ? "Analyzing..." : "Run Speech Test"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

/* ======================================================
   MRI TEST MODAL
====================================================== */
const MriTestModal = ({ close, onResult }) => {
  const { backendUrl } = useAppContext();

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  // Handle MRI upload
  const handleFile = (e) => {
    const file = e.target.files[0];
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  // Submit image to backend
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!image) {
      alert("Please upload MRI scan");
      return;
    }

    const form = new FormData();
    form.append("file", image);

    try {
      setLoading(true);

      const res = await axios.post(`${backendUrl}/predict/mri`, form, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setResult(res.data);
      onResult(res.data);
    } catch (err) {
      console.error(err);
      alert("MRI prediction failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex justify-center items-center p-4 z-50">
      <div className="bg-white p-6 rounded-xl shadow-xl max-w-xl w-full">
        <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <FaImage className="text-indigo-600" /> MRI Scan Test
        </h2>

        {result ? (
          <>
            <p className="font-bold text-gray-800">
              Prediction: {result.prediction}
            </p>
            <p className="text-gray-700 mb-2">
              Confidence: {(result.confidence * 100).toFixed(2)}%
            </p>

            <pre className="text-xs bg-gray-100 p-3 rounded">
              {JSON.stringify(result.probabilities, null, 2)}
            </pre>

            <button
              onClick={close}
              className="mt-4 w-full bg-indigo-600 text-white py-2 rounded-lg"
            >
              Close
            </button>
          </>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="file"
              accept="image/*"
              onChange={handleFile}
              className="w-full border p-2 rounded"
            />

            {preview && (
              <img
                src={preview}
                alt="Preview"
                className="w-full rounded-lg shadow"
              />
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-600 text-white py-2 rounded-lg"
            >
              {loading ? "Analyzing MRI..." : "Run MRI Test"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

/* ======================================================
   MAIN PAGE
====================================================== */
const Alzheimers = () => {
  const [speechModalOpen, setSpeechModalOpen] = useState(false);
  const [mriModalOpen, setMriModalOpen] = useState(false);
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [speechTestResult, setSpeechTestResult] = useState(null);
  const [mriTestResult, setMriTestResult] = useState(null);
  const [videoTestResult, setVideoTestResult] = useState(null);
  const [overallRisk, setOverallRisk] = useState("N/A");

  useEffect(() => {
    const calculateOverallRisk = () => {
      if (!speechTestResult || !mriTestResult || !videoTestResult) {
        return;
      }

      let total_score = 0;

      // Speech test
      if (speechTestResult.prediction === 'Dementia') {
        total_score += 1;
      }

      // MRI test
      if (mriTestResult.prediction === 'Very Mild Demented') {
        total_score += 0.5;
      } else if (mriTestResult.prediction === 'Mild Demented') {
        total_score += 1;
      } else if (mriTestResult.prediction === 'Moderate Demented') {
        total_score += 1.5;
      }

      // Video test
      if (videoTestResult.clinical_status !== 'NORMAL (Healthy Responsiveness)') {
        total_score += 1;
      }

      if (total_score >= 2.5) {
        setOverallRisk('High Risk');
      } else if (total_score >= 1.5) {
        setOverallRisk('Medium Risk');
      } else if (total_score > 0) {
        setOverallRisk('Low Risk');
      } else {
        setOverallRisk('No Risk');
      }
    };

    calculateOverallRisk();
  }, [speechTestResult, mriTestResult, videoTestResult]);


  return (
    <div className="p-8 bg-gray-50 min-h-full">
      <h1 className="text-3xl font-extrabold text-gray-900 mb-6 flex items-center gap-3">
        <FaBrain className="text-indigo-600" /> Cognitive Health Monitoring
      </h1>

      <div className="bg-indigo-700 text-white p-6 rounded-xl shadow-xl mb-8 flex justify-between items-center">
        <p className="text-lg font-semibold">Overall AI Risk Score</p>
        <div className="text-3xl font-extrabold flex items-center gap-2">
          <FaArrowDown size={20} className="text-green-300" /> N/A
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* SPEECH TEST CARD */}
        <div className="bg-white p-6 shadow-lg rounded-xl border-t-4 border-indigo-400">
          <FaMicrophone size={32} className="text-indigo-600 mb-3" />
          <h3 className="text-xl font-bold mb-2">Speech Test</h3>
          <p className="text-gray-500 text-sm mb-4">
            Record speech and get AI–based dementia risk analysis.
          </p>

          <button
            onClick={() => setSpeechModalOpen(true)}
            className="bg-indigo-600 w-full text-white py-2 rounded-lg hover:bg-indigo-700"
          >
            Start Speech Test
          </button>
        </div>

        {/* MRI TEST CARD */}
        <div className="bg-white p-6 shadow-lg rounded-xl border-t-4 border-indigo-400">
          <FaImage size={32} className="text-indigo-600 mb-3" />
          <h3 className="text-xl font-bold mb-2">MRI Scan Test</h3>
          <p className="text-gray-500 text-sm mb-4">
            Upload MRI brain scan for AI diagnosis.
          </p>

          <button
            onClick={() => setMriModalOpen(true)}
            className="bg-indigo-600 w-full text-white py-2 rounded-lg hover:bg-indigo-700"
          >
            Start MRI Test
          </button>
        </div>

       {/* VIDEO TEST CARD */}
<div className="bg-white p-6 shadow-lg rounded-xl border-t-4 border-indigo-400">
  <FaBrain size={32} className="text-indigo-600 mb-3" />
  <h3 className="text-xl font-bold mb-2">Emotional Video Test</h3>
  <p className="text-gray-500 text-sm mb-4">
    Watch video stimulus while AI records your facial emotions.
  </p>

  <button
    onClick={() => setVideoModalOpen(true)}
    className="bg-indigo-600 w-full text-white py-2 rounded-lg hover:bg-indigo-700"
  >
    Start Video Test
  </button>
</div>

      </div>

      {speechModalOpen && <SpeechTestModal close={() => setSpeechModalOpen(false)} onResult={setSpeechTestResult} />}
      {mriModalOpen && <MriTestModal close={() => setMriModalOpen(false)} onResult={setMriTestResult} />}
      {videoModalOpen && <VideoTestModal close={() => setVideoModalOpen(false)} onResult={setVideoTestResult} />}

    </div>
  );
};

export default Alzheimers;
/* ======================================================
   VIDEO TEST MODAL
====================================================== */
/* ======================================================
   VIDEO TEST MODAL (Frontend stimulus video)
====================================================== */

const VideoTestModal = ({ close, onResult }) => {
  const { backendUrl } = useAppContext();

  const [running, setRunning] = useState(false);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [graphUrl, setGraphUrl] = useState(null);

  const webcamRef = useRef(null);
  const canvasRef = useRef(null);
  const intervalRef = useRef(null);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (graphUrl) URL.revokeObjectURL(graphUrl);
    };
  }, [graphUrl]);

  useEffect(() => {
    const runTest = async () => {
      if (running) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true });
          if (webcamRef.current) webcamRef.current.srcObject = stream;

          intervalRef.current = setInterval(() => {
            if (webcamRef.current && canvasRef.current) {
              const video = webcamRef.current;
              const canvas = canvasRef.current;
              if (video.videoWidth > 0) {
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                canvas.toBlob((blob) => {
                  if (blob) {
                    const formData = new FormData();
                    formData.append('frame', blob, 'frame.jpg');
                    axios.post(`${backendUrl}/alz/video-system/frame`, formData).catch(() => {});
                  }
                }, 'image/jpeg');
              }
            }
          }, 1000);
        } catch (err) {
          console.error(err);
          alert("Failed to start webcam. Please ensure permissions are granted.");
          setRunning(false);
        }
      } else {
        if (intervalRef.current) clearInterval(intervalRef.current);
        if (webcamRef.current && webcamRef.current.srcObject) {
          webcamRef.current.srcObject.getTracks().forEach(track => track.stop());
          webcamRef.current.srcObject = null;
        }
      }
    };
    runTest();
  }, [running, backendUrl]);

  const startTest = async () => {
    try {
      await axios.post(`${backendUrl}/alz/video-system/start`);
      setAnalysis(null);
      setGraphUrl(null);
      setRunning(true);
    } catch (err) {
      console.error(err);
      alert("Failed to start backend video analysis");
    }
  };

  const stopTest = async () => {
    setLoading(true);
    setRunning(false);

    try {
      await axios.post(`${backendUrl}/alz/video-system/stop`);
      
      const [analysisRes, graphRes] = await Promise.all([
        axios.get(`${backendUrl}/report/analysis`),
        axios.get(`${backendUrl}/report/graph`, { responseType: 'blob' })
      ]);

      if (analysisRes.data) {
        setAnalysis(analysisRes.data);
        onResult(analysisRes.data);
      }

      if (graphRes.data) {
        const url = URL.createObjectURL(graphRes.data);
        setGraphUrl(url);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to generate report. No data might have been recorded.");
    }
    setLoading(false);
  };
  
  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex justify-center items-center p-4 z-50">
      <div className="bg-white p-6 rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col">
        <h2 className="text-2xl font-bold mb-4 flex items-center gap-2 flex-shrink-0">
          <FaBrain className="text-indigo-600" /> Emotional Video Test
        </h2>

        {analysis && graphUrl ? (
          <div className="flex flex-col flex-grow overflow-hidden">
            <div className="flex-grow overflow-y-auto pr-4 space-y-4">
              <div>
                <h3 className="text-xl font-bold text-gray-800">Clinical Report</h3>
                <p className={`text-lg font-semibold ${analysis.clinical_status === 'NORMAL (Healthy Responsiveness)' ? 'text-green-600' : 'text-red-600'}`}>
                  {analysis.clinical_status}
                </p>
                <p className="text-gray-600">{analysis.recommendation}</p>
              </div>
              
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-bold">Apathy Score: {analysis.apathy_score_percent}%</h4>
                <p className="text-sm text-gray-500">Duration: {analysis.total_duration_seconds}s</p>
              </div>

              <img src={graphUrl} alt="Patient emotion analysis graph" className="w-full rounded-lg shadow-md"/>
            </div>
            <div className="flex-shrink-0 pt-4">
                <button onClick={close} className="w-full bg-indigo-600 text-white py-2 rounded-lg">
                  Close
                </button>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <p className="font-semibold mb-1">Stimulus Video (Demo)</p>
                <video src={happyVideo} className="w-full rounded-lg border" autoPlay={running} muted playsInline loop controls />
              </div>
              <div>
                <p className="font-semibold mb-1">Your Webcam</p>
                <video ref={webcamRef} autoPlay muted className="w-full rounded-lg border" />
                <canvas ref={canvasRef} style={{ display: 'none' }} />
              </div>
            </div>
            <div className="flex-shrink-0">
                {!running ? (
                  <button onClick={startTest} className="w-full bg-indigo-600 text-white py-3 rounded-lg">
                    Start Emotional Test
                  </button>
                ) : (
                  <button onClick={stopTest} disabled={loading} className="w-full bg-red-600 text-white py-3 rounded-lg">
                    {loading ? 'Generating Report...' : 'Stop Test & Generate Report'}
                  </button>
                )}
                {loading && <p className="text-center mt-3 text-gray-600">Generating report...</p>}
            </div>
          </>
        )}
      </div>
    </div>
  );
};


