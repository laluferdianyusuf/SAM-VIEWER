import { Outlet, useLocation, useOutletContext } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import type { User } from "@/types/types";

export type DashboardContext = { user: User };

export function useDashboardUser() {
  return useOutletContext<DashboardContext>();
}

export function DashboardLayout() {
  const { user } = useDashboardUser();
  const location = useLocation();

  return (
    <div className="min-h-screen bg-surface-50 flex">
      <Sidebar user={user} />
      <main className="flex-1 overflow-auto">
        <div key={location.pathname} className="p-6 md:p-8 animate-fade-in">
          <Outlet context={{ user }} />
        </div>
      </main>
    </div>
  );
}
