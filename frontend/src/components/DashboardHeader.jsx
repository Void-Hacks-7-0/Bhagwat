import React from 'react';
import { Link } from 'react-router-dom';
import { FaShieldAlt, FaBell, FaCloudUploadAlt, FaUserCircle, FaTachometerAlt, FaHistory, FaCog, FaLaptop } from 'react-icons/fa';
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react'; // For dropdown menu
import { useAppContext } from '../../context/AppContext';

const DashboardHeader = ({ healthStatus = 'All Clear', alertCount = 2 }) => {
  // Determine status color classes
  const statusClasses = healthStatus === 'Review Needed'
    ? 'bg-red-100 text-red-700 border-red-300'
    : 'bg-green-100 text-green-700 border-green-300';

  const navItems = [
    { name: 'Overview', icon: FaTachometerAlt, path: '#' },
    { name: 'Reports/History', icon: FaHistory, path: '#' },

  ];
  const {logout} = useAppContext();
  const handlelogout = () => {
    logout();
  }

  return (
    <header className="sticky top-0 z-40 bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
        
        {/* Branding & Navigation */}
        <div className="flex items-center space-x-8">
          {/* Logo & Name */}
          <Link to="/" className="flex items-center gap-2">
            <FaShieldAlt size={28} className="text-indigo-600" />
            <span className="text-xl font-bold text-gray-900 hidden sm:block">HealthAI Guardian</span>
          </Link>
          
          {/* Main Navigation Links */}
          <nav className="hidden md:flex space-x-6">
            {navItems.map((item) => (
              <Link
                key={item.name}
                to={item.path}
                className="flex items-center space-x-2 text-sm font-medium text-gray-600 hover:text-indigo-600 transition"
              >
                <item.icon size={16} />
                <span>{item.name}</span>
              </Link>
            ))}
          </nav>
        </div>

        {/* Status, Actions & Profile */}
        <div className="flex items-center space-x-4">
          
          {/* Health Summary Badge (lg:block)
          <div className={`hidden lg:flex items-center border rounded-full px-3 py-1 text-sm font-semibold ${statusClasses}`}>
            {healthStatus}
          </div> */}

          {/* Primary Action: Upload Data
          <button className="flex items-center gap-2 bg-indigo-600 text-white font-medium py-2 px-3 rounded-lg hover:bg-indigo-700 transition duration-150 shadow-md text-sm">
            <FaCloudUploadAlt size={18} />
            <span className="hidden sm:inline">Upload Data</span>
          </button> */}
          
          {/* Alerts & Notifications */}
          <div className="relative">
            <button className="p-2 text-gray-500 hover:text-indigo-600 rounded-full hover:bg-gray-100 transition">
              <FaBell size={20} />
            </button>
            {alertCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center border-2 border-white">
                {alertCount}
              </span>
            )}
          </div>

          {/* User Profile Menu */}
          <Menu as="div" className="relative">
            <MenuButton className="flex items-center p-1 rounded-full text-gray-500 hover:ring-2 hover:ring-indigo-500 transition">
              <FaUserCircle size={30} />
            </MenuButton>
            <MenuItems 
              transition
              className="absolute right-0 mt-2 w-48 origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none data-[closed]:scale-95 data-[closed]:transform data-[closed]:opacity-0 data-[enter]:duration-100 data-[leave]:duration-75 data-[enter]:ease-out data-[leave]:ease-in"
            >
              <div className="py-1">
                <MenuItem>
                  <a href="#" className="block px-4 py-2 text-sm text-gray-700 data-[focus]:bg-gray-100">
                    Account Settings
                  </a>
                </MenuItem>
                <MenuItem>
                  <a onClick={handlelogout} href="#" className="block px-4 py-2 text-sm text-gray-700 data-[focus]:bg-gray-100">
                    Sign Out
                  </a>
                </MenuItem>
              </div>
            </MenuItems>
          </Menu>
        </div>
      </div>
    </header>
  );
};

export default DashboardHeader;