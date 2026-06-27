export function parseTimeString(value: string): Date {
  const [hours, minutes, seconds = "0"] = value.split(":");
  return new Date(
    Date.UTC(1970, 0, 1, Number(hours), Number(minutes), Number(seconds))
  );
}
