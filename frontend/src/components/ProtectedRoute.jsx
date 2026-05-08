import { Navigate } from "react-router-dom";
import { authStore } from "../features/auth/store";

export default function ProtectedRoute({ role, children }) {
  const { user, token } = authStore();
  if (!token) return <Navigate to="/login" replace />;
  if (role && user?.role !== role) return <Navigate to="/" replace />;
  return children;
}
