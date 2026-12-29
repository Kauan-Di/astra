import { Navigate, Outlet } from "react-router-dom"
import { useAuth } from "@/context/AuthContext"

export function ProRoute() {
  const { user } = useAuth()

  if (user?.plan !== "PRO") {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}
