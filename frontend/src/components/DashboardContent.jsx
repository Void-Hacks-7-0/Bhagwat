import React, { useState } from "react";
import {
  FaBrain,
  FaHeartbeat,
  FaTint, // Used for Diabetes (blood drop)
  FaCheckCircle,
  FaExclamationTriangle,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";

// --- Data Structure for Diseases ---
const diseaseData = {
  alzheimers: {
    title: "Alzheimer's Detection",
    icon: FaBrain,
    status: "Low Risk",
    color: "green",
    summary:
      "Cognitive assessment results indicate stable performance. AI analysis suggests a low risk profile based on current data. Regular monitoring (monthly) is recommended to maintain accuracy. No immediate action required.",
  },
  diabetes: {
    title: "Diabetes Management",
    icon: FaTint,
    status: "Review Needed",
    color: "red",
    summary:
      "Recent blood glucose logs show three significant spikes outside the target range in the last 7 days. High priority action is required. Please review dietary inputs and consult your physician immediately. AI suggests medication adjustment may be necessary.",
  },
  heart: {
    title: "Heart Disease Analysis",
    icon: FaHeartbeat,
    status: "Monitoring",
    color: "yellow",
    summary:
      "Cardiovascular risk score is moderate. The last ECG upload showed minor irregularities, but they are within expected variance. Maintain prescribed exercise routine and upload ECG data weekly for continuous monitoring. No critical alerts.",
  },
};

// --- Sub-Component: Disease Button Card ---
const DiseaseButtonCard = ({ diseaseKey, selected, onSelect }) => {
  const data = diseaseData[diseaseKey];

  const baseClasses =
    "bg-white p-6 rounded-xl shadow-lg border-2 transition duration-300 cursor-pointer flex items-center gap-4";
  const colorMap = {
    green: {
      text: "text-green-600",
      border: "border-green-500",
      iconBg: "bg-green-100",
    },
    red: {
      text: "text-red-600",
      border: "border-red-500",
      iconBg: "bg-red-100",
    },
    yellow: {
      text: "text-yellow-600",
      border: "border-yellow-500",
      iconBg: "bg-yellow-100",
    },
  };
  const classes = colorMap[data.color];

  return (
    <div
      onClick={() => onSelect(diseaseKey)}
      className={`${baseClasses} 
        ${
          selected
            ? classes.border +
              " ring-4 ring-offset-2 " +
              classes.border.replace("border-", "ring-")
            : "border-gray-200 hover:border-indigo-400"
        }`}
    >
      <div
        className={`w-12 h-12 flex items-center justify-center rounded-full ${classes.iconBg}`}
      >
        <data.icon size={24} className={classes.text} />
      </div>
      <div>
        <h3 className="text-lg font-bold text-gray-800">{data.title}</h3>
        <p className={`text-sm font-semibold ${classes.text}`}>
          {data.status === "Low Risk" || data.status === "Stable" ? (
            <FaCheckCircle className="inline mr-1" />
          ) : (
            <FaExclamationTriangle className="inline mr-1" />
          )}
          {data.status}
        </p>
      </div>
    </div>
  );
};

// --- Main Component: DashboardContent ---
const DashboardContent = () => {
  const navigate = useNavigate();
  // State to manage which disease summary is displayed. Defaults to 'alzheimers'.
  const [selectedDisease, setSelectedDisease] = useState("alzheimers");
  const currentSummary = diseaseData[selectedDisease];

  const colorMap = {
    green: "border-green-500 text-green-600 bg-green-50",
    red: "border-red-500 text-red-600 bg-red-50",
    yellow: "border-yellow-500 text-yellow-600 bg-yellow-50",
  };
  const summaryClasses = colorMap[currentSummary.color];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">
        AI Health Monitoring Overview
      </h1>

      {/* 1. Three Button Cards (Selection Mechanism) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        {Object.keys(diseaseData).map((key) => (
          <DiseaseButtonCard
            key={key}
            diseaseKey={key}
            selected={selectedDisease === key}
            onSelect={(k) => {
              setSelectedDisease(k);
              navigate(`/${k}`);
            }}
          />
        ))}
      </div>

      {/* 2. Large Summary Card (Displays content based on selection) */}
      <div
        className={`bg-white p-8 rounded-2xl shadow-xl border-t-4 ${summaryClasses}`}
      >
        <div className="flex items-center gap-4 mb-4 border-b pb-3 border-gray-100">
          <currentSummary.icon
            size={32}
            className={
              currentSummary.color === "green"
                ? "text-green-600"
                : currentSummary.color === "red"
                ? "text-red-600"
                : "text-yellow-600"
            }
          />
          <h2 className="text-2xl font-extrabold text-gray-900">
            {currentSummary.title} - AI Summary
          </h2>
        </div>

        <div className="text-lg text-gray-700 leading-relaxed mb-6">
          {currentSummary.summary}
        </div>

        <div className="flex justify-between items-center pt-4 border-t border-gray-100">
          <div className="text-sm font-medium text-gray-500">
            Current Status:{" "}
            <span
              className={`font-bold ${summaryClasses.replace(
                /bg-\w*-\d*|border-\w*-\d*/g,
                ""
              )}`}
            >
              {currentSummary.status}
            </span>
          </div>
          <button className="text-indigo-600 hover:text-indigo-700 font-semibold transition duration-150">
            View Full Report &rarr;
          </button>
        </div>
      </div>
    </div>
  );
};

export default DashboardContent;
