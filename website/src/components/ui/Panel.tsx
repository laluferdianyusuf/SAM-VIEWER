import type { ReactNode } from "react";

interface PanelProps {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function Panel({ title, action, children, className = "" }: PanelProps) {
  return (
    <div className={`panel overflow-hidden ${className}`}>
      {title && (
        <div className="panel-header flex items-center justify-between gap-3">
          <h3 className="panel-title">{title}</h3>
          {action}
        </div>
      )}
      <div className={title ? "panel-body" : "p-5"}>{children}</div>
    </div>
  );
}
