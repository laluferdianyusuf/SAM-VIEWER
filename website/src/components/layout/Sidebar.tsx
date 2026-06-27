import { NavLink, useNavigate } from "react-router-dom";
import { useLogout, isAdmin } from "@/hooks";
import type { User } from "@/types/types";
import {
  FiHome,
  FiHardDrive,
  FiBarChart2,
  FiUsers,
  FiMapPin,
  FiLogOut,
  FiClock,
  FiSettings,
  FiActivity,
} from "react-icons/fi";

interface SidebarProps {
  user: User;
}

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
    isActive
      ? "bg-brand-600 text-white shadow-sm"
      : "text-slate-400 hover:text-white hover:bg-white/10"
  }`;

export function Sidebar({ user }: SidebarProps) {
  const navigate = useNavigate();
  const logout = useLogout();

  const handleLogout = async () => {
    await logout.mutateAsync();
    navigate("/");
  };

  return (
    <aside className="w-64 min-h-screen bg-surface-900 text-white flex flex-col shrink-0">
      <div className="p-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600/20 text-brand-400">
            <FiActivity className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight">SAM Amman</h1>
            <p className="text-[11px] text-slate-400">Web Dashboard</p>
          </div>
        </div>
      </div>

      <nav className="flex flex-col gap-1 p-3 flex-1 overflow-y-auto no-scrollbar">
        <NavLink to="/dashboard/home" className={linkClass}>
          <FiHome className="shrink-0" /> Home
        </NavLink>
        <NavLink to="/dashboard/devices" className={linkClass}>
          <FiHardDrive className="shrink-0" /> Devices
        </NavLink>
        <NavLink to="/dashboard/viewer" className={linkClass}>
          <FiBarChart2 className="shrink-0" /> Data Viewer
        </NavLink>
        <NavLink to="/dashboard/schedule" className={linkClass}>
          <FiClock className="shrink-0" /> Scheduler
        </NavLink>
        <NavLink to="/dashboard/raspi" className={linkClass}>
          <FiSettings className="shrink-0" /> Raspi Config
        </NavLink>
        {isAdmin(user) && (
          <>
            <div className="my-2 border-t border-white/10" />
            <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Admin
            </p>
            <NavLink to="/dashboard/users" className={linkClass}>
              <FiUsers className="shrink-0" /> Users
            </NavLink>
            <NavLink to="/dashboard/locations" className={linkClass}>
              <FiMapPin className="shrink-0" /> Locations
            </NavLink>
          </>
        )}
      </nav>

      <div className="p-4 border-t border-white/10">
        <div className="rounded-lg bg-white/5 px-3 py-2.5 mb-3">
          <p className="text-sm font-medium text-white truncate">
            {user.username}
          </p>
          <p className="text-xs text-slate-400">{user.credential}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          disabled={logout.isPending}
          className="flex items-center gap-2 w-full px-3 py-2.5 text-sm font-medium text-red-400 hover:bg-red-500/10 rounded-lg transition-colors duration-200 disabled:opacity-50"
        >
          <FiLogOut className="shrink-0" />
          {logout.isPending ? "Logging out..." : "Logout"}
        </button>
      </div>
    </aside>
  );
}
