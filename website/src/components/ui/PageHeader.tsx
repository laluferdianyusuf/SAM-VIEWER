interface PageHeaderProps {
  title: string;
  description?: string;
}

export function PageHeader({ title, description }: PageHeaderProps) {
  return (
    <div className="mb-1">
      <div className="flex items-center gap-3">
        <div className="h-8 w-1 rounded-full bg-brand-600" />
        <div>
          <h2 className="text-2xl font-bold text-surface-900 tracking-tight">
            {title}
          </h2>
          {description && (
            <p className="text-sm text-slate-500 mt-0.5">{description}</p>
          )}
        </div>
      </div>
    </div>
  );
}
