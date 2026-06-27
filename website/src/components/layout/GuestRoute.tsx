import { Navigate, Outlet } from "react-router-dom";
import { useCurrentUser } from "@/hooks";
import { Loading } from "@/components/Loading";

export function GuestRoute() {
  const { data: user, isLoading } = useCurrentUser();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading />
      </div>
    );
  }

  if (user) {
    return <Navigate to="/dashboard/home" replace />;
  }

  return <Outlet />;
}
