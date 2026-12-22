const hourFormat = new Intl.DateTimeFormat("en-US", { hour: "numeric" });

export function formatReminderHour(hour: number) {
  return hourFormat.format(new Date(2000, 0, 1, hour));
}

export function browserTimeZone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}
