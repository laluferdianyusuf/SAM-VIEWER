import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface CustomTerminalProps {
  logs: string[];
  height?: string;
}

export function CustomTerminal({
  logs,
  height = "h-72",
}: CustomTerminalProps) {
  const terminalRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className={cn("panel overflow-hidden", height)}>
      <div className="panel-header flex items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
        <span className="ml-2 panel-title text-surface-600">Activity Log</span>
      </div>
      <div
        ref={terminalRef}
        className="bg-surface-900 text-emerald-400 font-mono text-xs p-4 h-[calc(100%-3rem)] overflow-y-auto leading-relaxed"
      >
        {logs.length === 0 ? (
          <div className="text-surface-500">No logs yet. Actions will appear here.</div>
        ) : (
          logs.map((line, index) => (
            <div key={index} className="whitespace-pre-wrap mb-1">
              <span className="text-brand-400">›</span> {line}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
