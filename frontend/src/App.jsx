import { Navigate, Route, Routes } from "react-router-dom";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import ValidatePage from "./pages/ValidatePage";
import AdminStudentsPage from "./pages/AdminStudentsPage";
import ProtectedRoute from "./components/ProtectedRoute";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/validate" element={<ValidatePage />} />
      <Route
        path="/admin/students"
        element={
          <ProtectedRoute role="Admin">
            <AdminStudentsPage />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
