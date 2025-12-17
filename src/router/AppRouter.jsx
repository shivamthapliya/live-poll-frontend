import { Routes, Route } from "react-router-dom";

import RoleSelect from "../pages/RoleSelect";
import StudentSetup from "../pages/StudentSetup";
import TeacherSetup from "../pages/TeacherSetup";
// import StudentWaiting from "../pages/StudentWaiting";
import StudentPoll from "../pages/StudentPoll";
import TeacherLivePoll from "../pages/TeacherLivePoll";
import TeacherLayout from "../layouts/TeacherLayout";
import StudentLayout from "../layouts/StudentLayout";
import KickedOutScreen from "../components/Kickedout";

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RoleSelect />} />

        {/* Student flow */}
        {/* <Route path="/student/setup" element={<StudentSetup />} />
        <Route path="/student/waiting" element={<StudentWaiting />} />
        <Route path="/student/poll" element={<StudentPoll />} /> */}

        <Route path="/student" element={<StudentLayout />}>
          <Route path="setup" element={<StudentSetup />} />
          <Route path="poll" element={<StudentPoll />} />
          <Route path="live" element={<TeacherLivePoll />} />
        </Route>

        {/* Teacher flow */}
        {/* <Route path="/teacher/setup" element={<TeacherSetup />} />
         */}
        <Route path="/teacher" element={<TeacherLayout />}>
          <Route path="setup" element={<TeacherSetup />} />
          <Route path="live" element={<TeacherLivePoll />} />
        </Route>
        <Route path="/teacher/poll" element={<TeacherLivePoll />} />
      <Route path="/kickedout" element={<KickedOutScreen />} />
      </Routes>

    </BrowserRouter>
  );
}
