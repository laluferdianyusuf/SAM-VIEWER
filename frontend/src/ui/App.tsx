import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { LogOut } from "lucide-react";
import { TopBar } from "./navigation/TopBar";
import { ViewerScreen } from "./screens/ViewerScreen";
import { HomeScreen } from "./screens/HomeScreen";
import { SettingScreen } from "./screens/SettingScreen";
import { SchedulerScreen } from "./screens/SchedulerScreen";
import { UserScreen } from "./screens/UserScreen";
import { DeviceScreen } from "./screens/DeviceScreen";
import { LoginScreen } from "./screens/LoginScreen";
import { useAuth } from "@/context/auth-context";
import { CustomModalDialog } from "./components/CustomModalDialog";
import { CustomLoading } from "./components/CustomLoading";
import { getVisibleMenus, type AppMenu } from "@/utils/roles";

function App() {
  const { handleLogout, user, isAuthenticated, authChecking } = useAuth();
  const visibleMenus = getVisibleMenus(user);
  const [activeTab, setActiveTab] = useState<AppMenu>("Home");
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    if (!visibleMenus.includes(activeTab)) {
      setActiveTab("Home");
    }
  }, [activeTab, visibleMenus]);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (authChecking) {
    return (
      <div className="app-shell items-center justify-center">
        <CustomLoading classname="h-screen" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case "Home":
        return <HomeScreen />;
      case "Viewer":
        return <ViewerScreen />;
      case "Setting":
        return <SettingScreen />;
      case "Scheduler":
        return <SchedulerScreen />;
      case "User Registration":
        return <UserScreen />;
      case "Device Registration":
        return <DeviceScreen />;
      default:
        return (
          <div className="empty-state h-64 panel">
            Selamat datang di SAM Amman
          </div>
        );
    }
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="flex items-center justify-between gap-4 px-4 py-1">
          <div className="flex items-center gap-4 min-w-0">
            <div className="hidden sm:flex flex-col shrink-0">
              <span className="text-base font-bold tracking-tight text-white">
                SAM Amman
              </span>
              <span className="text-[11px] text-slate-400">
                Speed Monitoring System
              </span>
            </div>
            <TopBar
              menus={[...visibleMenus]}
              activeTab={activeTab}
              onTabChange={(tab) => setActiveTab(tab as AppMenu)}
            />
          </div>
          <time
            dateTime={now.toISOString()}
            className="hidden md:block shrink-0 text-xs font-medium text-slate-300 tabular-nums"
          >
            {now.toLocaleString("id-ID", {
              weekday: "short",
              day: "2-digit",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
            })}
          </time>
        </div>
      </header>

      <main className="app-content">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="app-statusbar">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span className="font-medium text-surface-800">{user?.username}</span>
          </span>
          <span className="text-surface-300">|</span>
          <span className="rounded-md bg-surface-100 px-2 py-0.5 font-medium text-surface-600">
            {user?.credential}
          </span>
        </div>

        <CustomModalDialog
          title="Confirm Logout"
          cancelLabel="Cancel"
          confirmLabel="Logout"
          description="Are you sure you want to logout? You will need to sign in again to access the application."
          onConfirm={handleLogout}
          trigger={
            <button
              type="button"
              className="inline-flex items-center gap-1.5 text-brand-700 hover:text-brand-800 font-medium transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          }
        />
      </footer>
    </div>
  );
}

export default App;
