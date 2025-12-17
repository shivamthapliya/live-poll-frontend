import React, { useState } from "react";
import { Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSocket } from "../context/SocketContext";
import axios from "axios";
export default function StudentNameEntry() {
  const [name, setName] = useState("");
  const navigate = useNavigate();
  const { connectSocket, socketRef } = useSocket();

  const handleContinue = async () => {
    const trimmedName = name.trim();

    if (!trimmedName) {
      alert("Please enter your name");
      return;
    }
    const res = await axios.get(
      `${import.meta.env.VITE_BACKEND_URL}/participants/check-name`,
      {
        params: { name: trimmedName }
      }
    );

    if (res.data.exists) {
      alert("Student with this name already exists");
      return;
    }

    // 1️⃣ Open WebSocket connection (only once)
    if (!socketRef.current) {
      connectSocket({
        role: "student",
        name: trimmedName,
      });
    }

    // 2️⃣ Optional callback if parent needs the name
    // if (onContinue) {
    //   onContinue(trimmedName);
    // }

    // 3️⃣ Redirect to polling page
    console.log("navigating to poll page");
    navigate("/student/poll");
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleContinue();
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[#F2F2F2]">
      <div className="w-full max-w-2xl">
        {/* Header Badge */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-white text-sm font-medium bg-[#7765DA]">
            <Sparkles size={16} />
            Intervue Poll
          </div>
        </div>

        {/* Main Content */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-6 text-[#373737]">
            Let's Get Started
          </h1>
          <p className="text-lg text-[#6E6E6E] max-w-xl mx-auto">
            If you're a student, you'll be able to{" "}
            <span className="font-semibold text-[#373737]">
              submit your answers
            </span>
            , participate in live polls, and see how your responses compare with
            your classmates
          </p>
        </div>

        {/* Name Input */}
        <div className="mb-8">
          <label className="block text-lg font-semibold text-[#373737] mb-4">
            Enter your Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Enter your name..."
            className="w-full px-6 py-4 rounded-xl bg-white border-none focus:outline-none focus:ring-2 focus:ring-[#5767D0] text-[#373737] text-lg shadow-sm"
          />
        </div>

        {/* Continue Button */}
        <div className="flex justify-center">
          <button
            onClick={handleContinue}
            disabled={!name.trim()}
            className={`px-16 py-4 rounded-full text-white text-lg font-medium transition-all duration-300 ${
              name.trim()
                ? "bg-[#5767D0] hover:opacity-90 hover:shadow-lg transform hover:scale-105"
                : "bg-[#6E6E6E] opacity-50 cursor-not-allowed"
            }`}
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}
