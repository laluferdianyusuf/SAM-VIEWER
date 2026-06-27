export function Loading() {
  return (
    <div className="flex flex-col justify-center items-center py-20 gap-3 animate-fade-in">
      <div className="h-10 w-10 rounded-full border-[3px] border-surface-200 border-t-brand-600 animate-spin" />
      <p className="text-sm text-slate-500 animate-pulse">Loading...</p>
    </div>
  );
}
