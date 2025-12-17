import { Outlet } from "react-router-dom";
import { SocketProvider } from "../context/SocketContext";

export default function TeacherLayout() {
  return (
    <SocketProvider role="teacher">
      <Outlet />
    </SocketProvider>
  );
}
