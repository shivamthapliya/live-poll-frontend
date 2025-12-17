
import React, { useEffect, useState } from "react";
import { useSocket } from "../context/SocketContext";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { ParticipantsPanelWrapper } from '../components/Participant';

export default function LivePollResults() {
  const { socketRef } = useSocket();
  const socket = socketRef.current;
  const location = useLocation();
  const navigate = useNavigate();

  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState([]);
  const [results, setResults] = useState({});
  const [showResults, setShowResults] = useState(true);
  const [loading, setLoading] = useState(true);
  const [isStudentView, setIsStudentView] = useState(false);

  useEffect(() => {
    setIsStudentView(location.pathname.includes("student"));
  }, [location.pathname]);

  /* ---------------- INITIAL FETCH (GET API) ---------------- */

  useEffect(() => {
    const fetchInitialData = async () => {
      console.log("intial fetdata called");
      try {
        const pollRes = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/poll/active`);
        console.log("pollRes:", pollRes);
        if (pollRes.status !== 204) {
          setQuestion(pollRes.data.question);
          setOptions(pollRes.data.options);
        }

        const resultsRes = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/poll/results`);
        if (resultsRes.status !== 204) {
          setResults(resultsRes.data);
        }
      } catch (err) {
        console.error("Initial poll fetch failed", err);
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, []);

  /* ---------------- SOCKET EVENTS ---------------- */

  useEffect(() => {
    if (!socket) {navigate("/");
      return;}

    // 🔔 Poll started → navigate students
    socket.on("poll_started", () => {
      if (isStudentView) {
        navigate("/student/poll");
      }
    });

    // 📊 Live results
    socket.on("live_poll", (liveResults) => {
      setResults(liveResults);
      setShowResults(true);
    });

    // ✅ Final results
    socket.on("final_poll", (finalResults) => {
      setResults(finalResults);
      setShowResults(true);
    });

    socket.on("kicked", ({ reason }) => {
      if(isStudentView)
      navigate("/kickedout", { replace: true });
    });

    return () => {
      socket.off("poll_started");
      socket.off("live_poll");
      socket.off("final_poll");
      socket.off("kicked");
    };
  }, [socket, isStudentView, navigate]);

  /* ---------------- CALCULATIONS ---------------- */

  const totalVotes = Object.values(results).reduce(
    (sum, count) => sum + parseInt(count || 0),
    0
  );

  const getPercentage = (count) => {
    if (!totalVotes) return 0;
    return Math.round((count / totalVotes) * 100);
  };

  /* ---------------- LOADING SCREEN ---------------- */

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <p className="text-lg font-medium text-gray-600">
          Loading poll results...
        </p>
      </div>
    );
  }

  /* ---------------- UI ---------------- */

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white">
      <div className="w-full max-w-3xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-black">Question 1</h2>
          {/* <span className="text-red-600 font-medium">⏱ 00:15</span> */}
        </div>

        <div className="border rounded-xl overflow-hidden">
          <div className="bg-gray-700 text-white px-4 py-3 font-medium">
            {question || "Waiting for question..."}
          </div>

          <div className="p-4 space-y-4">
            {options.map((opt, idx) => {
              const count = parseInt(results[opt] || 0);
              const percentage = getPercentage(count);

              return (
                <div
                  key={opt}
                  className="relative flex items-center justify-between border rounded-lg overflow-hidden"
                >
                  <div
                    className="absolute left-0 top-0 h-full bg-indigo-500 transition-all"
                    style={{ width: `${percentage}%` }}
                  />

                  <div className="relative z-10 flex items-center gap-3 px-4 py-3">
                    <span className="w-6 h-6 flex items-center justify-center rounded-full bg-indigo-500 text-white text-sm">
                      {idx + 1}
                    </span>
                    <span className="font-medium">{opt}</span>
                  </div>

                  <div className="relative z-10 px-4 font-semibold">
                    {percentage}%
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Conditional rendering based on user role */}
        {isStudentView && showResults && (
          <p className="text-center mt-8 text-lg font-medium">
            Wait for the teacher to ask a new question..
          </p>
        )}

        {!isStudentView && showResults && (
          <div className="flex justify-end mt-8">
            <button
              onClick={() => navigate("/teacher/setup")}
              className="px-8 py-4 rounded-full bg-indigo-500 text-white text-lg font-medium hover:opacity-90 hover:shadow-lg transition-all flex items-center gap-2"
            >
              <span className="text-xl">+</span>
              Ask a new question
            </button>
          </div>
        )}
      </div>
        <div>
      {/* Your page content */}
      <ParticipantsPanelWrapper  />
    </div>
    </div>
  );
}