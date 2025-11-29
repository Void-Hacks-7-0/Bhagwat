import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  FaHeartbeat, FaClipboardCheck, FaTimes, FaPlay, FaPause, 
  FaRegClock, FaFilePdf, FaFileUpload, FaArrowRight, FaArrowLeft
} from "react-icons/fa";

import { useAppContext } from "../../context/AppContext";
import { useNavigate } from "react-router-dom";

const Heart = () => {
  const { backendUrl } = useAppContext();
  const navigate = useNavigate();

  // ------------------------------
  // UI State Management
  // ------------------------------
  const [activeView, setActiveView] = useState("home"); // 'home', 'manual'
  const [showWearableModal, setShowWearableModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);

  // ------------------------------
  // Configuration for Manual Inputs
  // ------------------------------
  const manualInputFields = [
    { name: "age", label: "Age of the patient", placeholder: "29 to 77", type: "number" },
    { name: "sex", label: "Gender", placeholder: "1 = Male, 0 = Female", type: "number" },
    { name: "cp", label: "Chest Pain Type", placeholder: "0: Typical, 1: Atypical, 2: Non-anginal, 3: Asymptomatic", type: "number" },
    { name: "trestbps", label: "Resting Blood Pressure", placeholder: "94 - 200 mm Hg", type: "number" },
    { name: "chol", label: "Serum Cholesterol", placeholder: "126 - 564 mg/dl", type: "number" },
    { name: "fbs", label: "Fasting Blood Sugar > 120 mg/dl", placeholder: "1 = True, 0 = False", type: "number" },
    { name: "restecg", label: "Resting ECG Results", placeholder: "0: Normal, 1: ST-T wave, 2: LV hypertrophy", type: "number" },
    { name: "thalach", label: "Max Heart Rate Achieved", placeholder: "71 - 202", type: "number" },
    { name: "exang", label: "Exercise Induced Angina", placeholder: "1 = Yes, 0 = No", type: "number" },
    { name: "oldpeak", label: "ST depression induced by exercise", placeholder: "0.0 - 6.2 (Float)", type: "number", step: "0.1" },
    { name: "slope", label: "Slope of peak exercise ST", placeholder: "0: Upsloping, 1: Flat, 2: Downsloping", type: "number" },
    { name: "ca", label: "Number of major vessels (0-3)", placeholder: "0 - 3 colored by fluoroscopy", type: "number" },
    { name: "thal", label: "Thalassemia", placeholder: "1 = Normal, 2 = Fixed, 3 = Reversable", type: "number" }
  ];

  // ------------------------------
  // Form States
  // ------------------------------
  const [manualForm, setManualForm] = useState({
    age: "", sex: "", cp: "", trestbps: "", chol: "", fbs: "",
    restecg: "", thalach: "", exang: "", oldpeak: "", slope: "", ca: "", thal: ""
  });
  const [manualResult, setManualResult] = useState(null);
  const [loadingManual, setLoadingManual] = useState(false);

  const [wearableForm, setWearableForm] = useState({
    age: 45, sex: 1, cp: 3, trestbps: 120, thalach: 75, exang: 0
  });
  const [wearableResult, setWearableResult] = useState(null);
  const [loadingWearable, setLoadingWearable] = useState(false);

  const [pdfFile, setPdfFile] = useState(null);
  const [uploadResult, setUploadResult] = useState(null);
  const [loadingUpload, setLoadingUpload] = useState(false);

  // ------------------------------
  // Live Data Simulation Logic
  // ------------------------------
  useEffect(() => {
    let interval;
    if (isSimulating && showWearableModal) {
      interval = setInterval(() => {
        setWearableForm((prev) => ({
          ...prev,
          thalach: Math.floor(Math.random() * (180 - 60 + 1) + 60),
          trestbps: Math.floor(Math.random() * (160 - 110 + 1) + 110),
          cp: Math.random() > 0.8 ? Math.floor(Math.random() * 3) : 3, 
        }));
      }, 2000); 
    }
    return () => clearInterval(interval);
  }, [isSimulating, showWearableModal]);

  // ------------------------------
  // Handlers
  // ------------------------------
  const handleManualChange = (e) => {
    setManualForm({ ...manualForm, [e.target.name]: e.target.value });
  };

  const handleWearableChange = (e) => {
    setWearableForm({ ...wearableForm, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setPdfFile(e.target.files[0]);
    setUploadResult(null);
  };

  const transferDataToForm = () => {
    if (uploadResult && uploadResult.extracted_data) {
      setManualForm({ ...manualForm, ...uploadResult.extracted_data });
      setShowUploadModal(false);
      setActiveView("manual"); // Switch to manual view to see data
    }
  };

  // ------------------------------
  // API Calls
  // ------------------------------
  const submitManual = async (e) => {
    e.preventDefault();
    try {
      setLoadingManual(true);
      const res = await axios.post(`${backendUrl}/heart/predict/heartdisease`, manualForm);
      setManualResult(res.data);
    } catch (err) {
      alert("Failed to predict. Check all fields.");
    } finally {
      setLoadingManual(false);
    }
  };

  const submitWearable = async (e) => {
    e.preventDefault();
    setIsSimulating(false); 
    try {
      setLoadingWearable(true);
      const res = await axios.post(`${backendUrl}/heart/predict/smartwatch`, wearableForm);
      setWearableResult(res.data);
    } catch (err) {
      alert("Failed to predict wearable data.");
    } finally {
      setLoadingWearable(false);
    }
  };

  const submitPdf = async (e) => {
    e.preventDefault();
    if (!pdfFile) {
        alert("Please select a PDF file first.");
        return;
    }
    const formData = new FormData();
    formData.append("file", pdfFile);

    try {
        setLoadingUpload(true);
        const res = await axios.post(`${backendUrl}/heart/predict/heartdisease/report`, formData, {
            headers: { "Content-Type": "multipart/form-data" },
        });
        setUploadResult(res.data);
    } catch (err) {
        alert("Failed to analyze PDF. Ensure it is a valid medical report.");
    } finally {
        setLoadingUpload(false);
    }
  };

  // ------------------------------
  // MAIN RENDER
  // ------------------------------
  return (
    <div className="p-8 bg-gray-50 min-h-screen relative">
      <h1 className="text-3xl font-extrabold text-gray-900 mb-8 flex items-center gap-3">
        <FaHeartbeat className="text-red-600" /> Heart Health Monitoring
      </h1>

      <button
        onClick={() => navigate("/dashboard")}
        className="mb-8 bg-gray-800 text-white px-4 py-2 rounded-lg hover:bg-gray-900 shadow flex items-center gap-2"
      >
        <FaArrowLeft /> Back to Dashboard
      </button>

      {/* ---------------- VIEW 1: SELECTION GRID (The 3 Boxes) ---------------- */}
      {activeView === "home" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            
            {/* Box 1: Upload PDF */}
            <div 
                onClick={() => setShowUploadModal(true)}
                className="bg-white p-8 rounded-2xl shadow-lg border-t-4 border-indigo-500 hover:shadow-2xl transition cursor-pointer transform hover:-translate-y-1 group"
            >
                <div className="bg-indigo-100 w-16 h-16 rounded-full flex items-center justify-center mb-4 group-hover:bg-indigo-600 transition">
                    <FaFilePdf className="text-2xl text-indigo-600 group-hover:text-white" />
                </div>
                <h2 className="text-xl font-bold text-gray-800 mb-2">Upload Report</h2>
                <p className="text-gray-500">
                    Analyze medical reports (PDF) directly using our parser to detect potential risks.
                </p>
            </div>

            {/* Box 2: Manual Input */}
            <div 
                onClick={() => setActiveView("manual")}
                className="bg-white p-8 rounded-2xl shadow-lg border-t-4 border-red-500 hover:shadow-2xl transition cursor-pointer transform hover:-translate-y-1 group"
            >
                <div className="bg-red-100 w-16 h-16 rounded-full flex items-center justify-center mb-4 group-hover:bg-red-600 transition">
                    <FaClipboardCheck className="text-2xl text-red-600 group-hover:text-white" />
                </div>
                <h2 className="text-xl font-bold text-gray-800 mb-2">Manual Input</h2>
                <p className="text-gray-500">
                    Enter clinical data parameters (age, cholesterol, bp) manually for a detailed prediction.
                </p>
            </div>

            {/* Box 3: Wearable Connect */}
            <div 
                onClick={() => { setShowWearableModal(true); setIsSimulating(true); }}
                className="bg-white p-8 rounded-2xl shadow-lg border-t-4 border-blue-500 hover:shadow-2xl transition cursor-pointer transform hover:-translate-y-1 group"
            >
                <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mb-4 group-hover:bg-blue-600 transition">
                    <FaRegClock className="text-2xl text-blue-600 group-hover:text-white" />
                </div>
                <h2 className="text-xl font-bold text-gray-800 mb-2">Connect Wearable</h2>
                <p className="text-gray-500">
                    Sync with a smartwatch to analyze live vitals like heart rate and blood pressure in real-time.
                </p>
            </div>
        </div>
      )}

      {/* ---------------- VIEW 2: MANUAL FORM ---------------- */}
      {activeView === "manual" && (
        <div className="bg-white p-6 rounded-xl shadow-xl border-t-4 border-red-400 max-w-4xl mx-auto animate-fade-in-up">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold flex items-center gap-2">
                    <FaClipboardCheck className="text-red-600" /> Manual Heart Disease Input
                </h2>
                <button 
                    onClick={() => setActiveView("home")}
                    className="text-gray-500 hover:text-gray-800 underline text-sm"
                >
                    Cancel & Go Back
                </button>
            </div>

            {manualResult ? (
                <ResultCard result={manualResult} onReset={() => setManualResult(null)} />
            ) : (
                <form onSubmit={submitManual} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {manualInputFields.map((field) => (
                        <div key={field.name} className="flex flex-col">
                            <label className="text-sm font-semibold text-gray-700 mb-1">
                                {field.label} <span className="text-red-500">*</span>
                            </label>
                            <input
                                type={field.type}
                                step={field.step}
                                name={field.name}
                                placeholder={field.placeholder}
                                value={manualForm[field.name]}
                                onChange={handleManualChange}
                                required
                                className="border border-gray-300 p-2 rounded focus:outline-none focus:ring-2 focus:ring-red-400"
                            />
                            <small className="text-xs text-gray-500 mt-1">{field.placeholder}</small>
                        </div>
                    ))}
                    <button
                        type="submit"
                        disabled={loadingManual}
                        className="col-span-1 md:col-span-2 bg-red-600 text-white py-3 rounded-lg font-bold hover:bg-red-700 transition"
                    >
                        {loadingManual ? "Predicting..." : "Predict Heart Disease"}
                    </button>
                </form>
            )}
        </div>
      )}

      {/* ---------------- MODAL 1: WEARABLE SMARTWATCH ---------------- */}
      {showWearableModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="bg-white p-6 rounded-xl shadow-2xl w-full max-w-2xl border-t-8 border-blue-500 relative animate-fade-in-up">
            <button 
              onClick={() => { setShowWearableModal(false); setIsSimulating(false); }}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <FaTimes size={24} />
            </button>

            <h2 className="text-2xl font-bold mb-2 flex items-center gap-2 text-gray-800">
              <FaRegClock className="text-blue-600" /> Live Smartwatch Feed
            </h2>
            
            <div className="flex items-center gap-2 mb-6">
                <span className={`h-3 w-3 rounded-full ${isSimulating ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></span>
                <span className="text-sm text-gray-500">{isSimulating ? "Receiving Live Data..." : "Simulation Paused"}</span>
                <button 
                  onClick={() => setIsSimulating(!isSimulating)}
                  className="ml-auto text-sm px-3 py-1 bg-gray-200 rounded flex items-center gap-2 hover:bg-gray-300"
                >
                  {isSimulating ? <><FaPause /> Pause Stream</> : <><FaPlay /> Start Stream</>}
                </button>
            </div>

            {wearableResult ? (
              <ResultCard result={wearableResult} onReset={() => setWearableResult(null)} />
            ) : (
              <form onSubmit={submitWearable} className="grid grid-cols-2 gap-4">
                {Object.keys(wearableForm).map((key) => (
                  <div key={key} className="flex flex-col">
                    <label className="text-sm font-semibold text-gray-700 mb-1 capitalize flex justify-between">
                      {key.replace(/_/g, " ")}
                      {(key === 'thalach' || key === 'trestbps') && isSimulating && (
                         <span className="text-xs text-blue-500 animate-pulse">● Live</span>
                      )}
                    </label>
                    <input
                      type="number"
                      name={key}
                      value={wearableForm[key]}
                      onChange={handleWearableChange}
                      required
                      className={`border p-2 rounded transition-all duration-300 ${
                         (key === 'thalach' || key === 'trestbps') && isSimulating ? 'bg-blue-50 border-blue-300 font-mono font-bold text-blue-700' : 'bg-white'
                      }`}
                    />
                  </div>
                ))}

                <div className="col-span-2 mt-4">
                    <button
                    type="submit"
                    disabled={loadingWearable}
                    className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition shadow-lg"
                    >
                    {loadingWearable ? "Analyzing..." : "Capture & Predict"}
                    </button>
                    <p className="text-xs text-center text-gray-400 mt-2">
                       *Clicking predict captures the current snapshot of live data
                    </p>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ---------------- MODAL 2: UPLOAD PDF ---------------- */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="bg-white p-6 rounded-xl shadow-2xl w-full max-w-lg border-t-8 border-indigo-500 relative animate-fade-in-up">
            <button 
              onClick={() => { setShowUploadModal(false); setUploadResult(null); setPdfFile(null); }}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <FaTimes size={24} />
            </button>

            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2 text-gray-800">
              <FaFileUpload className="text-indigo-600" /> Upload Medical Report
            </h2>

            {uploadResult ? (
               <div className="space-y-4">
                  <ResultCard result={uploadResult} onReset={() => setUploadResult(null)} />
                  
                  {uploadResult.extracted_data && (
                      <div className="bg-indigo-50 p-3 rounded-lg border border-indigo-100">
                          <p className="text-sm text-indigo-800 mb-2">
                              Data was successfully extracted.
                          </p>
                          <button 
                            onClick={transferDataToForm}
                            className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700"
                          >
                            <FaArrowRight /> Review & Edit in Form
                          </button>
                      </div>
                  )}
               </div>
            ) : (
                <form onSubmit={submitPdf} className="flex flex-col gap-6">
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:bg-gray-50 transition cursor-pointer relative">
                        <input 
                            type="file" 
                            accept=".pdf" 
                            onChange={handleFileChange}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <FaFilePdf className="text-4xl text-gray-400 mx-auto mb-2" />
                        <p className="text-gray-600 font-medium">
                            {pdfFile ? pdfFile.name : "Click to select a PDF file"}
                        </p>
                    </div>

                    <button
                        type="submit"
                        disabled={loadingUpload || !pdfFile}
                        className={`w-full py-3 rounded-lg font-bold text-white transition shadow-lg ${
                            loadingUpload || !pdfFile 
                            ? "bg-gray-400 cursor-not-allowed" 
                            : "bg-indigo-600 hover:bg-indigo-700"
                        }`}
                    >
                        {loadingUpload ? "Analyzing PDF..." : "Analyze Report"}
                    </button>
                </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
};

// ---------------- Result Card Component ----------------
const ResultCard = ({ result, onReset }) => {
  return (
    <div className="bg-gray-50 rounded-lg p-6 shadow-inner border text-center">
      <p className="font-semibold text-xl mb-4">
        Prediction Status:{" "}
        <span className={result.prediction === 1 ? "text-red-600" : "text-green-600"}>
          {result.result || result.status}
        </span>
      </p>
      {result.risk_probability && (
        <p className="mt-2 text-gray-700">Risk Probability: {Math.round(result.risk_probability * 100) / 100}%</p>
      )}
      {result.confidence && <p className="mt-2 text-gray-700">Confidence: {result.confidence}%</p>}

      <button
        onClick={onReset}
        className="mt-6 w-full max-w-xs bg-gray-800 text-white py-2 rounded-lg hover:bg-gray-900"
      >
        Run Again
      </button>
    </div>
  );
};

export default Heart;