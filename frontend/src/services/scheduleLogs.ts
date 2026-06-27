import { loadStoredLogs } from "@/utils/helpers";

export function appendScheduleLog(
  key: string,
  prev: string[],
  message: string
): string[] {
  const line = `> ${new Date().toLocaleString()} ${message}`;
  const next = [...prev, line];
  localStorage.setItem(key, JSON.stringify(next));
  return next;
}

export function initScheduleLogs(key: string): string[] {
  return loadStoredLogs(key);
}

export const SCHEDULE_LOG_COLLECT_KEY = "scheduler_log_collect";
export const SCHEDULE_LOG_SYNC_KEY = "scheduler_log_sync";

export function formatScheduleLogTime(text: string): string {
  return `${new Date().toLocaleString()} : ${text}`;
}
