import React, { useState,useEffect } from 'react';
import { Sparkles, Plus, Trash2 } from 'lucide-react';
import { useSocket } from "../context/SocketContext";
import { useNavigate } from 'react-router-dom';
import axios from "axios";


export default function TeacherCreatePoll({ participants = [] }) {
  const { connectSocket, socketRef } = useSocket();
  const [question, setQuestion] = useState('');
  const navigate = useNavigate();
  const [options, setOptions] = useState([
    // { id: 1, text: '', isCorrect: true },
    // { id: 2, text: '', isCorrect: false }
  ]);
  const [timer, setTimer] = useState(60);
  const [charCount, setCharCount] = useState(0);

  useEffect(() => {
    connectSocket({ role: "teacher" });
  }, []);
  const socket = socketRef.current;
  useEffect(() => {
  const socket = socketRef.current;
  if (!socket) return;

  const handleError = (message) => {
    alert(message);
  };

  socket.on("error", handleError);

  return () => {
    socket.off("error", handleError);
  };
}, [socketRef.current]);

  const addOption = () => {
    const newId = Math.max(...options.map(o => o.id), 0) + 1;
    setOptions([...options, { id: newId, text: '', isCorrect: false }]);
  };

  const removeOption = (id) => {
    // if (options.length > 2) {
      setOptions(options.filter(opt => opt.id !== id));
    // }
  };

  const updateOptionText = (id, value) => {
    setOptions(options.map(opt => 
      opt.id === id ? { ...opt, text: value } : opt
    ));
  };

  const toggleCorrectOption = (id) => {
    setOptions(options.map(opt => 
      opt.id === id ? { ...opt, isCorrect: !opt.isCorrect } : opt
    ));
  };

  const handleQuestionChange = (e) => {
    const value = e.target.value;
    if (value.length <= 100) {
      setQuestion(value);
      setCharCount(value.length);
    }
  };

  const handleCreatePoll = async () => {
  if (!question.trim()) {
    alert("Please enter a question");
    return;
  }

  const filledOptions = options.filter(opt => opt.text.trim());
  if (filledOptions.length < 2) {
    alert("Please provide at least 2 options");
    return;
  }

  const optionTexts = filledOptions.map(opt => opt.text.trim());

  try {
    // ✅ STEP 1: Check if poll already active
    const res = await axios.get(
      `${import.meta.env.VITE_BACKEND_URL}/poll/is-active`
    );

    if (res.data.active) {
      alert("A poll is already active. Please wait for it to end.");
      return; // ⛔ STOP HERE
    }

    // ✅ STEP 2: Create poll via socket
    if (socket) {
      socket.emit("create_poll", {
        question: question.trim(),
        options: optionTexts
      });
    }

    // ✅ STEP 3: Reset form
    setQuestion("");
    setCharCount(0);
    setOptions([]);

    // ✅ STEP 4: Navigate AFTER success
    navigate("/teacher/live");

  } catch (err) {
    console.error("Failed to check poll status", err);
    alert("Unable to verify poll status. Please try again.");
  }
};


  const handleKickParticipant = (socketId) => {
    if (confirm('Are you sure you want to remove this participant?')) {
      socket?.emit('kick_participant', socketId);
    }
  };

  return (
    <div className="min-h-screen bg-[#F2F2F2] p-6 overflow-hidden">
      <div className="max-w-6xl mx-auto">
        {/* Header Badge */}
        <div className="flex items-center gap-2 mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-white text-sm font-medium bg-[#7765DA]">
            <Sparkles size={16} />
            Intervue Poll
          </div>
        </div>

        {/* Title Section */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-[#373737] mb-2">Let's Get Started</h1>
          <p className="text-[#6E6E6E]">
            you'll have the ability to create and manage polls, ask questions, and monitor your students' responses in real-time.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Poll Creation Form */}
          <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm">
            {/* Question Input Section */}
            <div className="flex items-center justify-between mb-6">
              <label className="text-lg font-semibold text-[#373737]">Enter your question</label>
              <div className="px-4 py-2 bg-[#F2F2F2] rounded-lg text-sm font-medium text-[#373737]">
                {timer} seconds ▼
              </div>
            </div>

            <textarea
              value={question}
              onChange={handleQuestionChange}
              placeholder="Enter your question..."
              className="w-full px-4 py-3 rounded-lg bg-[#F2F2F2] border-none focus:outline-none focus:ring-2 focus:ring-[#5767D0] text-[#373737] mb-2 resize-none"
              rows="4"
            />
            <div className="text-right text-sm text-[#6E6E6E] mb-6">
              {charCount}/100
            </div>

            <div className="grid md:grid-cols-2 gap-6 mb-6">
              {/* Edit Options Section */}
              <div>
                <label className="block text-lg font-semibold text-[#373737] mb-4">Edit Options</label>
                <div className="space-y-3">
                  {options.map((option, index) => (
                    <div key={option.id} className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#7765DA] text-white flex items-center justify-center font-medium flex-shrink-0 text-sm">
                        {index + 1}
                      </div>
                      <input
                        type="text"
                        value={option.text}
                        onChange={(e) => updateOptionText(option.id, e.target.value)}
                        placeholder="Enter option"
                        className="flex-1 px-4 py-2 rounded-lg bg-[#F2F2F2] border-none focus:outline-none focus:ring-2 focus:ring-[#5767D0] text-[#373737]"
                      />
                      {options.length > 2 && (
                        <button
                          onClick={() => removeOption(option.id)}
                          className="p-2 text-[#6E6E6E] hover:text-red-500 transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <button
                  onClick={addOption}
                  className="mt-4 px-4 py-2 rounded-lg border-2 border-[#7451B6] text-[#7451B6] font-medium hover:bg-[#7451B6] hover:text-white transition-all flex items-center gap-1"
                >
                  <Plus size={18} />
                  Add More option
                </button>
              </div>

              {/* Is it Correct Section */}
              <div>
                <label className="block text-lg font-semibold text-[#373737] mb-4">Is it Correct?</label>
                <div className="space-y-3">
                  {options.map((option, index) => (
                    <div key={option.id} className="flex items-center gap-4 h-10">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <div 
                          onClick={() => toggleCorrectOption(option.id)}
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center cursor-pointer transition-all ${
                            option.isCorrect 
                              ? 'border-[#7765DA] bg-[#7765DA]' 
                              : 'border-[#6E6E6E]'
                          }`}
                        >
                          {option.isCorrect && (
                            <div className="w-2.5 h-2.5 rounded-full bg-white"></div>
                          )}
                        </div>
                        <span className="text-[#373737] font-medium">Yes</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <div 
                          onClick={() => toggleCorrectOption(option.id)}
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center cursor-pointer transition-all ${
                            !option.isCorrect 
                              ? 'border-[#7765DA] bg-[#7765DA]' 
                              : 'border-[#6E6E6E]'
                          }`}
                        >
                          {!option.isCorrect && (
                            <div className="w-2.5 h-2.5 rounded-full bg-white"></div>
                          )}
                        </div>
                        <span className="text-[#373737] font-medium">No</span>
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

         
        </div>

        {/* Divider Line */}
      </div>
        <div className="border-t border-gray-300 mt-8 mb-6 h-1 w-screen"></div>

        {/* Ask Question Button */}
        <div className="flex justify-end">
          <button
            onClick={handleCreatePoll}
            className="px-12 py-4 rounded-full bg-[#7765DA] text-white text-lg font-medium hover:opacity-90 hover:shadow-lg transition-all"
          >
            Ask Question
          </button>
        </div>
    </div>
  );
}