// src/components/admin/ProtectedRoute.jsx
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function ProtectedRoute() {
  const { user, loading } = useAuth();

  // Wait for the server to tell us who is signed in
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F9F7F2] text-sm text-[#173F40]">
        Loading…
      </div>
    );
  }

  // Not signed in, or signed in as a customer
  if (user?.role !== "admin") {
    return <Navigate to="/admin/login" replace />;
  }

  return <Outlet />;
}