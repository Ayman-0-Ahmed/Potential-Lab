import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/store/auth";

export function RequireAuth() {
  const user = useAuth((s) => s.user);
  const location = useLocation();
  return user ? <Outlet /> : <Navigate to="/login" state={{ from: location }} replace />;
}

export function PublicOnly() {
  const user = useAuth((s) => s.user);
  return user ? <Navigate to="/dashboard" replace /> : <Outlet />;
}