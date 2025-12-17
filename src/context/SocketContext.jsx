import { createContext, useContext, useRef } from "react";
import { io } from "socket.io-client";

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const socketRef = useRef(null);

  const connectSocket = ({ role, name }) => {
    if (!socketRef.current) {
      socketRef.current = io(`${import.meta.env.VITE_BACKEND_URL}`, {
        query: role === "student"
          ? { role, name }
          : { role }
      });
    }
    return socketRef.current;
  };

  return (
    <SocketContext.Provider value={{ socketRef, connectSocket }}>
      {children}
    </SocketContext.Provider>
  );
}

export const useSocket = () => useContext(SocketContext);
