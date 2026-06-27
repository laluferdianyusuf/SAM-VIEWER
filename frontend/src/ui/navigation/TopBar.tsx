interface TopBarProps {
  menus?: string[];
  activeTab?: string;
  onTabChange?: (tab: string) => void;
}

export function TopBar({ menus = [], activeTab, onTabChange }: TopBarProps) {
  return (
    <nav className="flex items-center gap-1 px-2 py-2 overflow-x-auto">
      {menus.map((menu) => {
        const isActive = activeTab === menu;
        return (
          <button
            key={menu}
            type="button"
            onClick={() => onTabChange?.(menu)}
            className={`relative whitespace-nowrap rounded-lg px-4 py-2.5 text-sm font-medium transition-all duration-200 cursor-pointer ${
              isActive
                ? "bg-white text-brand-800 shadow-md"
                : "text-slate-300 hover:text-white hover:bg-white/10"
            }`}
          >
            {menu}
            {isActive && (
              <span className="absolute bottom-1 left-1/2 h-0.5 w-6 -translate-x-1/2 rounded-full bg-brand-500" />
            )}
          </button>
        );
      })}
    </nav>
  );
}
