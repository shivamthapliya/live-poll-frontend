import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useNavigate } from "react-router-dom";

export default function LivePollingSystem() {
  const [selectedRole, setSelectedRole] = useState('');
  const navigate = useNavigate();

  const handleContinue = () => {
    if (selectedRole === "teacher") {
      navigate("/teacher/setup");
    } else if (selectedRole === "student") {
      navigate("/student/setup");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ background: '#F2F2F2' }}>
      <div className="w-full max-w-4xl">
        {/* Header Badge */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-white text-sm font-medium" style={{ background: '#7765DA' }}>
            <Sparkles size={16} />
            Intervue Poll
          </div>
        </div>

        {/* Main Content */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-4" style={{ color: '#373737' }}>
            Welcome to the <span style={{ color: '#373737' }}>Live Polling System</span>
          </h1>
          <p className="text-lg" style={{ color: '#6E6E6E' }}>
            Please select the role that best describes you to begin using the live polling system
          </p>
        </div>

        {/* Role Cards */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* Student Card */}
          <button
            onClick={() => setSelectedRole('student')}
            className={`p-8 rounded-2xl text-left transition-all duration-300 ${
              selectedRole === 'student' 
                ? 'ring-4 shadow-lg' 
                : 'hover:shadow-md'
            }`}
            style={{
              background: '#FFFFFF',
              borderWidth: '2px',
              borderStyle: 'solid',
              borderColor: selectedRole === 'student' ? '#5767D0' : '#F2F2F2',
              ringColor: selectedRole === 'student' ? '#5767D0' : 'transparent'
            }}
          >
            <h2 className="text-2xl font-bold mb-3" style={{ color: '#373737' }}>
              I'm a Student
            </h2>
            <p style={{ color: '#6E6E6E' }}>
              Lorem Ipsum is simply dummy text of the printing and typesetting industry
            </p>
          </button>

          {/* Teacher Card */}
          <button
            onClick={() => setSelectedRole('teacher')}
            className={`p-8 rounded-2xl text-left transition-all duration-300 ${
              selectedRole === 'teacher' 
                ? 'ring-4 shadow-lg' 
                : 'hover:shadow-md'
            }`}
            style={{
              background: '#FFFFFF',
              borderWidth: '2px',
              borderStyle: 'solid',
              borderColor: selectedRole === 'teacher' ? '#5767D0' : '#F2F2F2',
              ringColor: selectedRole === 'teacher' ? '#5767D0' : 'transparent'
            }}
          >
            <h2 className="text-2xl font-bold mb-3" style={{ color: '#373737' }}>
              I'm a Teacher
            </h2>
            <p style={{ color: '#6E6E6E' }}>
              Submit answers and view live poll results in real-time.
            </p>
          </button>
        </div>

        {/* Continue Button */}
        <div className="flex justify-center">
          <button
            disabled={!selectedRole}
            onClick={handleContinue}
            className={`px-12 py-4 rounded-full text-white text-lg font-medium transition-all duration-300 ${
              selectedRole
                ? "hover:opacity-90 hover:shadow-lg transform hover:scale-105"
                : "opacity-50 cursor-not-allowed"
            }`}
            style={{
              background: selectedRole ? "#5767D0" : "#6E6E6E",
            }}
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}