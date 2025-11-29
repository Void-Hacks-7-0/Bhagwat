import React from 'react';
import DashboardHeader from '../components/DashboardHeader';
import DashboardContent from '../components/DashboardContent';
import DashboardFooter from '../components/DashboardFooter';

const Dashboard = () => {
  return (
    <div className="min-h-screen flex flex-col">
      
      {/* 1. Header Component */}
      <DashboardHeader 
        healthStatus="Review Needed" // Example status
        alertCount={3} // Example alert count
      />
      
      {/* 2. Main Content Area */}
      <main className="flex-grow">
        <DashboardContent />
      </main>
      
      {/* 3. Footer Component */}
      <DashboardFooter 
        lastSync="2025-11-29 11:45 AM" // Example time
      />
      
    </div>
  );
};

export default Dashboard;