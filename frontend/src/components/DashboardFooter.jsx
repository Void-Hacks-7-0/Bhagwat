import React from 'react';
import { FaHeart, FaHandsHelping, FaBug } from 'react-icons/fa';

const DashboardFooter = ({ lastSync = '2025-11-29 10:30 AM', version = 'v1.2.0' }) => {
  return (
    <footer className="bg-gray-50 border-t border-gray-200 mt-10 p-6">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center text-center md:text-left">
        
        {/* Legal and Support Links */}
        <div className="flex flex-wrap justify-center space-x-4 md:space-x-6 text-sm mb-4 md:mb-0">
          <a href="#" className="text-gray-500 hover:text-indigo-600 transition">Privacy Policy</a>
          <a href="#" className="text-gray-500 hover:text-indigo-600 transition">Terms of Service</a>
          <a href="#" className="text-gray-500 hover:text-indigo-600 transition">Security</a>
          <a href="#" className="flex items-center gap-1 text-indigo-500 hover:text-indigo-600 transition">
            <FaHandsHelping size={14} /> Support
          </a>
          <button className="flex items-center gap-1 text-sm text-pink-500 hover:text-pink-600 transition">
            <FaBug size={14} /> Send Feedback
          </button>
        </div>

        {/* App Status and Copyright */}
        <div className="flex flex-col items-center md:items-end space-y-1">
          <p className="text-xs text-gray-400">
            Last Data Sync: <span className="font-semibold text-gray-500">{lastSync}</span> | Version {version}
          </p>
          <p className="text-xs text-gray-500 flex items-center gap-1">
            &copy; {new Date().getFullYear()} HealthAI Guardian. All rights reserved. 
          </p>
        </div>
      </div>
    </footer>
  );
};

export default DashboardFooter;