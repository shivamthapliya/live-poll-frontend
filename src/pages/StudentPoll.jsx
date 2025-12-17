


import React, { useState, useEffect } from 'react';
import { Sparkles, MessageSquare, Loader2 } from 'lucide-react';
import { useSocket } from "../context/SocketContext";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { ParticipantsPanelWrapper } from '../components/Participant';
/* ---------------- STUDENT WAITING SCREEN ---------------- */

function StudentWaitingScreen() {
  const navigate = useNavigate();
  const { socketRef } = useSocket();
  const socket = socketRef.current;
  useEffect(() => {
    if (!socket) {navigate("/");
      return;
    }
    socket.on("kicked", ({ reason }) => {
      navigate("/kickedout", { replace: true });
    });

    return () => {
      socket.off("kicked");
    };
  }, [socket]);
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[#F2F2F2]">
      <div className="text-center">
        <div className="flex justify-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-white text-sm font-medium bg-[#7765DA]">
            <Sparkles size={16} />
            Intervue Poll
          </div>
        </div>

        <div className="mb-8">
          <Loader2
            className="w-24 h-24 text-[#5767D0] animate-spin mx-auto"
            strokeWidth={2.5}
          />
        </div>

        <h2 className="text-3xl font-bold text-[#373737] mb-2">
          Wait for the teacher to ask questions..
        </h2>
      </div>

      <button className="fixed bottom-8 right-8 w-16 h-16 bg-[#5767D0] rounded-full flex items-center justify-center text-white shadow-lg hover:opacity-90 transition-all">
        <MessageSquare size={24} />
      </button>
      <div>
            {/* Your page content */}
            <ParticipantsPanelWrapper  />
          </div>
    </div>
  );
}

/* ---------------- STUDENT POLL SCREEN ---------------- */

function StudentPollScreen({ question, options, onSubmit, timeLeft }) {
  const [selectedOption, setSelectedOption] = useState(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const navigate = useNavigate();
   useEffect(() => {
    if (timeLeft === 0 && !hasSubmitted) {
      navigate("/student/live");
    }
  }, [timeLeft, hasSubmitted, navigate]);
  
  const handleSubmit = () => {
    if (selectedOption !== null && !hasSubmitted) {
      onSubmit(options[selectedOption]);
      setHasSubmitted(true);
      navigate("/student/live");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[#F2F2F2]">
      <div className="w-full max-w-3xl">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-[#373737]">Question 1</h1>
          <div className="flex items-center gap-2 text-red-500 text-xl font-semibold">
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            <span>
              {String(Math.floor(timeLeft / 60)).padStart(2, '0')}:
              {String(timeLeft % 60).padStart(2, '0')}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-8">
          <div className="bg-[#6E6E6E] px-6 py-4">
            <p className="text-white text-lg font-medium">{question}</p>
          </div>

          <div className="p-6 space-y-4">
            {options.map((option, index) => (
              <button
                key={index}
                onClick={() => !hasSubmitted && setSelectedOption(index)}
                disabled={hasSubmitted}
                className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${
                  selectedOption === index
                    ? 'border-[#5767D0] bg-[#5767D0] bg-opacity-5'
                    : 'border-[#F2F2F2] bg-[#F2F2F2] hover:border-[#5767D0]'
                } ${hasSubmitted ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                    selectedOption === index
                      ? 'bg-[#5767D0] text-white'
                      : 'bg-[#6E6E6E] text-white'
                  }`}
                >
                  {index + 1}
                </div>
                <span className="text-[#373737] font-medium text-left">
                  {option}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            onClick={handleSubmit}
            disabled={selectedOption === null || hasSubmitted}
            className={`px-16 py-4 rounded-full text-white text-lg font-medium transition-all ${
              selectedOption !== null && !hasSubmitted
                ? 'bg-[#5767D0] hover:opacity-90 hover:shadow-lg'
                : 'bg-[#6E6E6E] opacity-50 cursor-not-allowed'
            }`}
          >
            {hasSubmitted ? 'Submitted' : 'Submit'}
          </button>
        </div>
      </div>

      <button className="fixed bottom-8 right-8 w-16 h-16 bg-[#5767D0] rounded-full flex items-center justify-center text-white shadow-lg hover:opacity-90 transition-all">
        <MessageSquare size={24} />
      </button>
      <div>
            {/* Your page content */}
            <ParticipantsPanelWrapper  />
          </div>
    </div>
  );
}

/* ---------------- MAIN STUDENT POLL COMPONENT ---------------- */

export default function StudentPoll() {
  const [pollData, setPollData] = useState(null);
  const [timeLeft, setTimeLeft] = useState(60);
  const [isWaiting, setIsWaiting] = useState(true);
  const navigate = useNavigate();
  const { socketRef } = useSocket();
  const socket = socketRef.current;

  /* ---------- GET ACTIVE POLL ON PAGE LOAD ---------- */
  useEffect(() => {
    const fetchActivePoll = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/poll/active`);

        if (res.status === 204) {
          setIsWaiting(true);
          setPollData(null);
          return;
        }

        setPollData({
          question: res.data.question,
          options: res.data.options
        });
        setTimeLeft(res.data.timeLeft || 60);
        setIsWaiting(false);
      } catch (err) {
        console.error("Error fetching active poll", err);
        setIsWaiting(true);
      }
    };

    fetchActivePoll();
  }, []);

  /* ---------- SOCKET EVENTS ---------- */
  useEffect(() => {
    if (!socket) {navigate("/");
      return;
    }

    socket.on("poll_started", async () => {
      const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/poll/active`);
      setPollData(res.data);
      setTimeLeft(res.data.timeLeft || 60);
      setIsWaiting(false);
    });

    socket.on("final_poll", () => {
      setPollData(null);
      setIsWaiting(true);
    });

    socket.on("kicked", ({ reason }) => {
      navigate("/kickedout", { replace: true });
    });

    return () => {
      socket.off("poll_started");
      socket.off("final_poll");
      socket.off("kicked");
    };
  }, [socket]);

  /* ---------- TIMER ---------- */
  useEffect(() => {
    if (!isWaiting && pollData) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [isWaiting, pollData]);

  /* ---------- SUBMIT ANSWER ---------- */
  const handleSubmitAnswer = (option) => {
    if (socket) {
      socket.emit("submit_answer", option);
    }
  };

  if (isWaiting || !pollData) {
    return <StudentWaitingScreen />;
  }

  return (
    <StudentPollScreen
      question={pollData.question}
      options={pollData.options}
      onSubmit={handleSubmitAnswer}
      timeLeft={timeLeft}
    />
  );
}
