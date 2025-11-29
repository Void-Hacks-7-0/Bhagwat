import React from 'react';
import { useNavigate } from 'react-router-dom';

// ✅ ICON IMPORTS (SAFE & WORKING)
import { 
  FaShieldAlt, 
  FaBrain, 
  FaHeartbeat, 
  FaArrowRight, 
  FaStar, 
  FaTint 
} from 'react-icons/fa';

// ✅ COLOR CONFIG
const colors = {
  purple: { icon: 'text-purple-600', bg: 'bg-purple-100' },
  blue: { icon: 'text-indigo-600', bg: 'bg-indigo-100' },
  red: { icon: 'text-red-500', bg: 'bg-red-100' },
};

// ✅ Feature Card Component
const FeatureCard = ({ icon: Icon, title, description, colorClass }) => (
  <div className="flex items-center gap-5 bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition duration-300 transform hover:-translate-y-0.5 cursor-pointer">
    <div className={`w-12 h-12 flex items-center justify-center rounded-lg ${colorClass.bg}`}>
      <Icon className={colorClass.icon} size={24} />
    </div>
    <div>
      <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
      <p className="text-sm text-gray-500">{description}</p>
    </div>
  </div>
);

// ✅ Main Landing Page
const LandingPage = () => {
  // ❌ ERROR CORRECTED: useNavigate must be called inside the component function
  const navigate = useNavigate();
  
  const handleLoginbutton = () => {
    navigate('/login');
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans">

      {/* ✅ HEADER */}
      <header className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <FaShieldAlt size={28} className="text-indigo-600" />
          <div>
            <span className="text-xl font-bold text-gray-900">HealthAI Guardian</span>
            <p className="text-xs text-gray-500">Intelligent Health Monitoring</p>
          </div>
        </div>
        <button 
          onClick={handleLoginbutton} 
          className="bg-indigo-600 text-white font-medium py-2 px-5 rounded-full hover:bg-indigo-700 transition shadow-md"
        >
          Login / Sign Up
        </button>
      </header>

      {/* ✅ MAIN SECTION */}
      <main className="max-w-7xl mx-auto px-4 pt-10 pb-20 grid lg:grid-cols-5 gap-10">

        {/* ✅ LEFT PANEL */}
        <section className="lg:col-span-3">
          <h2 className="text-4xl font-extrabold text-gray-900 mb-4">
            AI-Powered Health Detection
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Our advanced AI system detects:
          </p>

          <div className="space-y-5">
            <FeatureCard
              icon={FaBrain}
              title="Alzheimer's Disease"
              description="Early detection & cognitive monitoring"
              colorClass={colors.purple}
            />

            <FeatureCard
              icon={FaTint}
              title="Diabetes"
              description="Blood sugar prediction & monitoring"
              colorClass={colors.blue}
            />

            <FeatureCard
              icon={FaHeartbeat}
              title="Heart Disease"
              description="Cardiac risk & health tracking"
              colorClass={colors.red}
            />
          </div>

          <p className="mt-10 text-sm text-gray-500">
            AI-driven real-time analysis for early disease prevention.
          </p>
        </section>

        {/* ✅ RIGHT PANEL */}
        <aside className="lg:col-span-2">
          <div className="bg-white p-8 rounded-2xl shadow-xl sticky top-10">
            <h3 className="text-lg font-semibold text-gray-800">User Feedback</h3>
            <p className="text-sm text-gray-500 mb-6">
              Trusted by doctors & patients
            </p>

            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 bg-gray-200 rounded-full flex items-center justify-center">
                PFP
              </div>
              <div>
                <p className="font-semibold">Dr. Michael Chen</p>
                <p className="text-sm text-gray-500">Cardiologist</p>
              </div>
            </div>

            <div className="flex text-yellow-500 mb-6">
              {[...Array(5)].map((_, i) => (
                <FaStar key={i} className="w-5 h-5" />
              ))}
            </div>

            <blockquote className="italic text-gray-700 border-l-4 border-indigo-500 pl-4 mb-8">
              "HealthAI Guardian has transformed early disease detection with outstanding accuracy."
            </blockquote>

            <div className="flex justify-between items-center">
              <div className="flex space-x-2">
                <span className="w-5 h-2 bg-indigo-600 rounded-full"></span>
                <span className="w-2 h-2 bg-gray-300 rounded-full"></span>
                <span className="w-2 h-2 bg-gray-300 rounded-full"></span>
              </div>
              <div className="flex space-x-3">
                <FaArrowRight className="rotate-180 text-gray-400 cursor-pointer" />
                <FaArrowRight className="text-gray-700 cursor-pointer" />
              </div>
            </div>

          </div>
        </aside>

      </main>
    </div>
  );
};

export default LandingPage;