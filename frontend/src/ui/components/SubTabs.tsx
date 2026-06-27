interface SubTabItem<T extends string> {
  id: T;
  label: string;
}

interface SubTabsProps<T extends string> {
  tabs: SubTabItem<T>[];
  activeTab: T;
  onChange: (tab: T) => void;
}

export function SubTabs<T extends string>({
  tabs,
  activeTab,
  onChange,
}: SubTabsProps<T>) {
  return (
    <div className="inline-flex items-center gap-1 rounded-lg bg-surface-100 p-1 mb-5">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`rounded-md px-4 py-2 text-sm font-medium transition-all duration-200 cursor-pointer ${
              isActive
                ? "bg-white text-brand-700 shadow-sm ring-1 ring-surface-200"
                : "text-surface-600 hover:text-surface-900 hover:bg-white/60"
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
