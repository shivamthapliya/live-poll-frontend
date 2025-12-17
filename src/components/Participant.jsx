import React, { useState, useEffect } from 'react';
import { MessageSquare, Users, X } from 'lucide-react';
import axios from "axios";
import { useSocket } from "../context/SocketContext";

export default function ParticipantsPanel({ socket, isTeacher = false }) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('participants');
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(true);

  /* ---------------- INITIAL FETCH ---------------- */
  useEffect(() => {
    const fetchParticipants = async () => {
      try {
        const response = await fetch('http://13.201.92.60:3000/participants');
        const data = await response.json();
        setParticipants(data);
      } catch (error) {
        console.error('Failed to fetch participants:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchParticipants();
  }, []);

  /* ---------------- SOCKET EVENTS ---------------- */
  useEffect(() => {
    if (!socket) return;

    socket.on('participants_update', (updatedParticipants) => {
      console.log('Participants updated:', updatedParticipants);
      setParticipants(updatedParticipants);
    });

    return () => {
      socket.off('participants_update');
    };
  }, [socket]);

  /* ---------------- KICK PARTICIPANT ---------------- */
  const handleKickOut = (socketId) => {
    if (!isTeacher) return;
    
    if (window.confirm('Are you sure you want to kick out this participant?')) {
      socket?.emit('kick_participant', socketId);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-8 right-8 w-16 h-16 bg-[#5767D0] rounded-full flex items-center justify-center text-white shadow-lg hover:opacity-90 transition-all z-50"
      >
        {isOpen ? <X size={24} /> : <MessageSquare size={24} />}
      </button>

      {/* Side Panel */}
      {isOpen && (
        <div className="fixed right-8 bottom-28 w-96 bg-white rounded-2xl shadow-2xl overflow-hidden z-40 border border-gray-200">
          {/* Tabs */}
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab('chat')}
              className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                activeTab === 'chat'
                  ? 'text-[#5767D0] border-b-2 border-[#5767D0]'
                  : 'text-[#6E6E6E] hover:text-[#373737]'
              }`}
            >
              Chat
            </button>
            <button
              onClick={() => setActiveTab('participants')}
              className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                activeTab === 'participants'
                  ? 'text-[#5767D0] border-b-2 border-[#5767D0]'
                  : 'text-[#6E6E6E] hover:text-[#373737]'
              }`}
            >
              Participants
            </button>
          </div>

          {/* Content */}
          <div className="h-96 overflow-y-auto">
            {activeTab === 'chat' && (
              <div className="p-6 text-center text-[#6E6E6E]">
                <MessageSquare size={48} className="mx-auto mb-4 opacity-50" />
                <p>Chat functionality coming soon</p>
              </div>
            )}

            {activeTab === 'participants' && (
              <div className="p-4">
                {/* Header */}
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-200">
                  <span className="font-semibold text-[#373737]">Name</span>
                  {isTeacher && (
                    <span className="font-semibold text-[#373737]">Action</span>
                  )}
                </div>

                {/* Participants List */}
                {loading ? (
                  <div className="text-center py-8 text-[#6E6E6E]">
                    Loading participants...
                  </div>
                ) : participants.length === 0 ? (
                  <div className="text-center py-8 text-[#6E6E6E]">
                    <Users size={48} className="mx-auto mb-4 opacity-50" />
                    <p>No participants yet</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {participants.map((participant) => (
                      <div
                        key={participant.socketId}
                        className="flex items-center justify-between py-2"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-[#5767D0] flex items-center justify-center text-white text-sm font-medium">
                            {participant.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium text-[#373737]">
                              {participant.name}
                            </p>
                          </div>
                        </div>

                        {isTeacher && (
                          <button
                            onClick={() => handleKickOut(participant.socketId)}
                            className="text-[#5767D0] hover:text-[#4F0DCE] font-medium text-sm transition-colors"
                          >
                            Kick out
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

// Wrapper component to handle location checking
export function ParticipantsPanelWrapper() {
  // Check if current URL contains 'teacher'
   const { socketRef } = useSocket();
   const socket = socketRef.current;
  const isTeacher = window.location.pathname.includes('teacher');

  return <ParticipantsPanel socket={socket} isTeacher={isTeacher} />;
}