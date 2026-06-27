import { FiActivity } from "react-icons/fi";
import { Login } from "../contents/Login";

export default function Auth() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-surface-900 via-brand-900 to-surface-800 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-brand-500/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-teal-400/10 blur-3xl" />
      </div>

      <div className="relative w-full overflow-hidden max-w-[400px] animate-slide-up rounded-2xl ">
        <div className="panel shadow-2xl py-6 shadow-black/20 border-0 ">
          <div className="h-1.5 rounded-t-xl bg-gradient-to-r from-brand-400 via-brand-600 to-brand-700" />

          <div className="p-8 space-y-6">
            <div className="flex flex-col items-center text-center mb-8">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 mb-4">
                <FiActivity className="h-7 w-7" />
              </div>
              <h1 className="text-2xl font-bold text-surface-900 tracking-tight">
                SAM Amman
              </h1>
              <p className="text-sm text-slate-500 mt-1">
                Sign in to your monitoring dashboard
              </p>
            </div>

            <Login />
          </div>
        </div>

        <p className="text-center text-xs text-slate-400 mt-6">
          Speed monitoring & device management platform
        </p>
      </div>
    </div>
  );
}
