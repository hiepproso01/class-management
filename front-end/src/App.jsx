import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useState } from "react";
import Login from "./modules/login/index";
import InstructorLayout from "./modules/dashboard-instructor/List/index";
import StudentsPage from "./modules/dashboard-instructor/ListTable/management-student/index";
import LessonsPage from "./modules/dashboard-instructor/ListTable/management-lesson/index";
import MessagesPage from "./modules/dashboard-instructor/ListTable/message/index";
import StudentLayout from "./modules/dashboard-student/List/index";
import StudentLessonsPage from "./modules/dashboard-student/ListTable/management-lesson/index";
import StudentChatPage from "./modules/dashboard-student/ListTable/message/index";
function App() {
   const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login onLogin={setUser} />} />

        <Route
          path="/"
          element={
            !user ? <Navigate to="/login" /> : user.role === "instructor"
              ? <Navigate to="/instructor-dashboard" />
              : <Navigate to="/student-dashboard" />
          }
        />

        {/* Instructor routes */}
        <Route
          path="/instructor-dashboard"
          element={
            user?.userType === "instructor" ? (
              <InstructorLayout />
            ) : (
              <Navigate to="/login" />
            )
          }
        >
          <Route index element={<Navigate to="students" />} />
          <Route path="students" element={<StudentsPage />} />
          <Route path="lessons" element={<LessonsPage />} />
          <Route path="messages" element={<MessagesPage />} />
        </Route>

        {/* Student routes */}
        <Route
          path="/student-dashboard"
          element={
            user?.userType === "student" ? (
              <StudentLayout />
            ) : (
              <Navigate to="/login" />
            )
          }
        >
           <Route index element={<Navigate to="lessons-student" />} />
          <Route path="lessons-student" element={<StudentLessonsPage />} />
          <Route path="messages-student" element={<StudentChatPage />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
