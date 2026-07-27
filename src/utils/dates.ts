/** Formats an ISO date/time for a locale and IANA time zone. */
export function formatDate(
  value: string,
  locale = "en",
  timeZone = "UTC",
  options: Intl.DateTimeFormatOptions = { dateStyle: "medium", timeStyle: "short" },
): string {
  return new Intl.DateTimeFormat(locale, { ...options, timeZone }).format(new Date(value));
}

