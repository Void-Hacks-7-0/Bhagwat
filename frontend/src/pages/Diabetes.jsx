import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  FaTint, FaClipboardCheck, FaTimes, FaPlay, FaPause, 
  FaRegClock, FaFilePdf, FaFileUpload, FaArrowRight, FaArrowLeft
} from "react-icons/fa";

import { useAppContext } from "../../context/AppContext";
import { useNavigate } from "react-router-dom";

const Diabetes = () => {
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
  // Configuration for Inputs
  // ------------------------------
  const diabetesInputFields = [
    { name: "age", label: "Age", placeholder: "e.g. 45", type: "number" },
    { name: "gender", label: "Gender", type: "select", options: ["Male", "Female", "Other"] },
    { name: "bmi", label: "BMI", placeholder: "e.g. 24.5", type: "number", step: "0.1" },
    { name: "HbA1c_level", label: "HbA1c Level", placeholder: "e.g. 5.5", type: "number", step: "0.1" },
    { name: "blood_glucose_level", label: "Blood Glucose Level", placeholder: "e.g. 100", type: "number" },
    { name: "hypertension", label: "Hypertension", type: "select", options: ["0", "1"], labels: ["No", "Yes"] },
    { name: "heart_disease", label: "Heart Disease", type: "select", options: ["0", "1"], labels: ["No", "Yes"] },
    { name: "smoking_history", label: "Smoking History", type: "select", options: ["never", "current", "former", "ever", "not current"] },
  ];

  // ------------------------------
  // Form States
  // ------------------------------
  const [manualForm, setManualForm] = useState({
    age: "", gender: "Male", bmi: "", HbA1c_level: "", 
    blood_glucose_level: "", hypertension: "0", heart_disease: "0", smoking_history: "never"
  });
  const [manualResult, setManualResult] = useState(null);
  const [loadingManual, setLoadingManual] = useState(false);

  // Wearable State (Default Mock Data)
  const [wearableForm, setWearableForm] = useState({
    age: 28, gender: "Female", bmi: 22.5, HbA1c_level: 5.0, 
    blood_glucose_level: 95, hypertension: "0", heart_disease: "0", smoking_history: "never"
  });
  const [wearableResult, setWearableResult] = useState(null);
  const [loadingWearable, setLoadingWearable] = useState(false);

  // PDF State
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
          // Simulate Glucose fluctuating between 80 and 130
          blood_glucose_level: Math.floor(Math.random() * (130 - 80 + 1) + 80),
          // Slightly fluctuate HbA1c for realism (rarely changes fast, but for visual effect)
          HbA1c_level: (Math.random() * (5.5 - 4.8) + 4.8).toFixed(1),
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
    if (uploadResult && uploadResult.inputs) {
      // Mapping backend result 'inputs' back to form
      // Note: Backend might return "gender_Male": 1 due to one-hot, 
      // but usually for extraction we prefer raw data. 
      // Assuming extraction returns compatible keys:
      setManualForm({ ...manualForm, ...uploadResult.inputs });
      setShowUploadModal(false);
      setActiveView("manual");
    }
  };

  // ------------------------------
  // API Calls
  // ------------------------------
  const submitData = async (data, setLoading, setResult) => {
    try {
      setLoading(true);
      const res = await axios.post(`${backendUrl}/predict/diabetes`, data);
      setResult(res.data);
    } catch (err) {
      alert("Prediction failed. Please check your inputs.");
    } finally {
      setLoading(false);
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
        // Assuming you create a similar endpoint for diabetes reports
        const res = await axios.post(`${backendUrl}/predict/diabetes/report`, formData, {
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
        <FaTint className="text-blue-600" /> Diabetes Risk Prediction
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
                <h2 className="text-xl font-bold text-gray-800 mb-2">Upload Lab Report</h2>
                <p className="text-gray-500">
                    Upload your blood test report (PDF) to automatically extract glucose and HbA1c levels.
                </p>
            </div>

            {/* Box 2: Manual Input */}
            <div 
                onClick={() => setActiveView("manual")}
                className="bg-white p-8 rounded-2xl shadow-lg border-t-4 border-blue-500 hover:shadow-2xl transition cursor-pointer transform hover:-translate-y-1 group"
            >
                <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mb-4 group-hover:bg-blue-600 transition">
                    <FaClipboardCheck className="text-2xl text-blue-600 group-hover:text-white" />
                </div>
                <h2 className="text-xl font-bold text-gray-800 mb-2">Manual Input</h2>
                <p className="text-gray-500">
                    Fill in the clinical form with details like BMI, Age, and Glucose level manually.
                </p>
            </div>

            {/* Box 3: Wearable Connect */}
            <div 
                onClick={() => { setShowWearableModal(true); setIsSimulating(true); }}
                className="bg-white p-8 rounded-2xl shadow-lg border-t-4 border-purple-500 hover:shadow-2xl transition cursor-pointer transform hover:-translate-y-1 group"
            >
                <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mb-4 group-hover:bg-purple-600 transition">
                    <FaRegClock className="text-2xl text-purple-600 group-hover:text-white" />
                </div>
                <h2 className="text-xl font-bold text-gray-800 mb-2">Connect CGM/Watch</h2>
                <p className="text-gray-500">
                    Sync with a Continuous Glucose Monitor (CGM) or Smartwatch for live health analysis.
                </p>
            </div>
        </div>
      )}

      {/* ---------------- VIEW 2: MANUAL FORM ---------------- */}
      {activeView === "manual" && (
        <div className="bg-white p-6 rounded-xl shadow-xl border-t-4 border-blue-400 max-w-4xl mx-auto animate-fade-in-up">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold flex items-center gap-2">
                    <FaClipboardCheck className="text-blue-600" /> Manual Diabetes Input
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
                <form onSubmit={(e) => { e.preventDefault(); submitData(manualForm, setLoadingManual, setManualResult); }} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {diabetesInputFields.map((field) => (
                        <div key={field.name} className="flex flex-col">
                            <label className="text-sm font-semibold text-gray-700 mb-1">
                                {field.label} <span className="text-red-500">*</span>
                            </label>
                            
                            {field.type === 'select' ? (
                                <select
                                    name={field.name}
                                    value={manualForm[field.name]}
                                    onChange={handleManualChange}
                                    className="border border-gray-300 p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white"
                                >
                                    {field.options.map((opt, idx) => (
                                        <option key={opt} value={opt}>
                                            {field.labels ? field.labels[idx] : opt}
                                        </option>
                                    ))}
                                </select>
                            ) : (
                                <input
                                    type={field.type}
                                    step={field.step}
                                    name={field.name}
                                    placeholder={field.placeholder}
                                    value={manualForm[field.name]}
                                    onChange={handleManualChange}
                                    required
                                    className="border border-gray-300 p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
                                />
                            )}
                        </div>
                    ))}
                    <button
                        type="submit"
                        disabled={loadingManual}
                        className="col-span-1 md:col-span-2 bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition"
                    >
                        {loadingManual ? "Analyzing..." : "Predict Diabetes Risk"}
                    </button>
                </form>
            )}
        </div>
      )}

      {/* ---------------- MODAL 1: WEARABLE SMARTWATCH ---------------- */}
      {showWearableModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="bg-white p-6 rounded-xl shadow-2xl w-full max-w-2xl border-t-8 border-purple-500 relative animate-fade-in-up">
            <button 
              onClick={() => { setShowWearableModal(false); setIsSimulating(false); }}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <FaTimes size={24} />
            </button>

            <h2 className="text-2xl font-bold mb-2 flex items-center gap-2 text-gray-800">
              <FaRegClock className="text-purple-600" /> Live Health Feed
            </h2>
            
            <div className="flex items-center gap-2 mb-6">
                <span className={`h-3 w-3 rounded-full ${isSimulating ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></span>
                <span className="text-sm text-gray-500">{isSimulating ? "Receiving Live Vitals..." : "Simulation Paused"}</span>
                <button 
                  onClick={() => setIsSimulating(!isSimulating)}
                  className="ml-auto text-sm px-3 py-1 bg-gray-200 rounded flex items-center gap-2 hover:bg-gray-300"
                >
                  {isSimulating ? <><FaPause /> Pause</> : <><FaPlay /> Start</>}
                </button>
            </div>

            {wearableResult ? (
              <ResultCard result={wearableResult} onReset={() => setWearableResult(null)} />
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); setIsSimulating(false); submitData(wearableForm, setLoadingWearable, setWearableResult); }} className="grid grid-cols-2 gap-4">
                {Object.keys(wearableForm).map((key) => {
                    // Find label from config if possible
                    const config = diabetesInputFields.find(f => f.name === key);
                    const label = config ? config.label : key.replace(/_/g, " ");
                    
                    return (
                        <div key={key} className="flex flex-col">
                            <label className="text-sm font-semibold text-gray-700 mb-1 capitalize flex justify-between">
                            {label}
                            {/* Highlight changing values */}
                            {(key === 'blood_glucose_level') && isSimulating && (
                                <span className="text-xs text-purple-500 animate-pulse">● Live</span>
                            )}
                            </label>
                            <input
                                type="text" 
                                name={key}
                                value={wearableForm[key]}
                                onChange={handleWearableChange}
                                readOnly={isSimulating} // Prevent edit during live sim
                                className={`border p-2 rounded transition-all duration-300 ${
                                    (key === 'blood_glucose_level') && isSimulating ? 'bg-purple-50 border-purple-300 font-mono font-bold text-purple-700' : 'bg-white'
                                }`}
                            />
                        </div>
                    )
                })}

                <div className="col-span-2 mt-4">
                    <button
                    type="submit"
                    disabled={loadingWearable}
                    className="w-full bg-purple-600 text-white py-3 rounded-lg font-bold hover:bg-purple-700 transition shadow-lg"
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
              <FaFileUpload className="text-indigo-600" /> Upload Report
            </h2>

            {uploadResult ? (
               <div className="space-y-4">
                  <ResultCard result={uploadResult} onReset={() => setUploadResult(null)} />
                  
                  {uploadResult.inputs && (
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
  // Determine status color based on prediction text
  const isDiabetes = result.prediction === "Diabetes";

  return (
    <div className="bg-gray-50 rounded-lg p-6 shadow-inner border text-center">
      <p className="font-semibold text-xl mb-4">
        Prediction Status:{" "}
        <span className={isDiabetes ? "text-red-600" : "text-green-600"}>
          {result.prediction}
        </span>
      </p>
      
      {result.risk_score !== undefined && (
        <p className="mt-2 text-gray-700">
            Risk Probability: {(result.risk_score * 100).toFixed(2)}%
        </p>
      )}

      <button
        onClick={onReset}
        className="mt-6 w-full max-w-xs bg-gray-800 text-white py-2 rounded-lg hover:bg-gray-900"
      >
        Run Again
      </button>
    </div>
  );
};

export default Diabetes;