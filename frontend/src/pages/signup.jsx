import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  FaShieldAlt, FaUser, FaLock, FaEnvelope, 
  FaPhone, FaPencilAlt 
} from 'react-icons/fa';
import { useAppContext } from '../../context/AppContext';
import axios from 'axios';

const Signup = () => {
  const navigate = useNavigate();
  const { backendUrl, login } = useAppContext(); // using login for auto login

  const [formData, setFormData] = useState({
    name: '',
    username: '',
    email: '',
    phone: '',
    password: '',
  });

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');

    try {
      const response = await axios.post(`${backendUrl}/auth/signup`, formData);

      setMessage("Account created successfully!");

      // Auto login
      await login(formData.username, formData.password);

      navigate('/dashboard');
      
    } catch (err) {
      if (err.response?.data?.detail) {
        setError(err.response.data.detail);
      } else {
        setError("Signup failed. Please try again.");
      }
    }

    setLoading(false);
  };

  const InputField = ({ id, label, type = 'text', icon: Icon, placeholder }) => (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      <div className="relative">
        <span className="absolute inset-y-0 left-0 flex items-center pl-3">
          <Icon className="h-5 w-5 text-gray-400" />
        </span>
        <input
          type={type}
          id={id}
          value={formData[id]}
          onChange={handleChange}
          required
          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
          placeholder={placeholder}
        />
      </div>
    </div>
  );

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-50 p-6">
      <div className="bg-white p-10 rounded-2xl shadow-2xl w-full max-w-lg">

        <div className="flex flex-col items-center mb-8">
          <FaShieldAlt size={40} className="text-indigo-600 mb-2" />
          <h2 className="text-3xl font-bold text-gray-800">Create Account</h2>
          <p className="text-gray-500 text-sm">Join HealthAI Guardian today!</p>
        </div>

        {message && (
          <p className="text-center text-green-600 font-medium mb-3">{message}</p>
        )}
        {error && (
          <p className="text-center text-red-600 font-medium mb-3">{error}</p>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <InputField
              id="name"
              label="Full Name"
              icon={FaPencilAlt}
              placeholder="John Doe"
            />
            <InputField
              id="username"
              label="Username"
              icon={FaUser}
              placeholder="healthfan"
            />
          </div>

          <InputField
            id="email"
            type="email"
            label="Email Address"
            icon={FaEnvelope}
            placeholder="john@example.com"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <InputField
              id="phone"
              label="Phone Number"
              type="tel"
              icon={FaPhone}
              placeholder="1234567890"
            />
            <InputField
              id="password"
              label="Password"
              type="password"
              icon={FaLock}
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full text-white font-semibold py-3 rounded-lg transition duration-200 shadow-md mt-6
              ${loading ? "bg-gray-400 cursor-not-allowed" : "bg-indigo-600 hover:bg-indigo-700"}
            `}
          >
            {loading ? "Creating Account..." : "Sign Up"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          Already have an account?
          <Link
            to="/login"
            className="font-medium text-indigo-600 hover:text-indigo-500 ml-1"
          >
            Log In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;
