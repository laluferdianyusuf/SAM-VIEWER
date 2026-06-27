import { Navigate, Outlet } from "react-router-dom";
import { Loading } from "@/components/Loading";
import { useCurrentUser } from "@/hooks";

export function ProtectedRoute() {
  const { data: user, isLoading, isFetching } = useCurrentUser();

  if (isLoading || isFetching) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  return <Outlet context={{ user }} />;
}
