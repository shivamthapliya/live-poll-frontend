import { Outlet, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { SocketProvider, useSocket } from "../context/SocketContext";

function StudentSocketGuard() {
  const { socketRef } = useSocket();
  const navigate = useNavigate();

  useEffect(() => {
    const socket = socketRef.current;
    console.log("Setting up kicked listener for student");
    if (!socket) return;
    console.log("Setting up kicked listener for student");
    const handleKicked = ({ reason }) => {
      // alert(reason || "You were removed from the session");
      navigate("/kickedout", { replace: true });
    };

    socket.on("kicked", handleKicked);

    return () => {
      socket.off("kicked", handleKicked);
    };
  }, [navigate, socketRef]);

  return <Outlet />;
}

export default function StudentLayout() {
  return (
    <SocketProvider role="student">
      {/* <StudentSocketGuard /> */}
      <Outlet />
    </SocketProvider>
  );
}
