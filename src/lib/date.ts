const timeZone = "Asia/Dhaka";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone,
  day: "numeric",
  month: "long",
  year: "numeric",
});

const timeFormat = new Intl.DateTimeFormat("en-US", {
  timeZone,
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

/** Formats an ISO date in Dhaka time, for example "5 June 2024, 4:06 PM". */
export function formatDhakaDateTime(iso: string): string {
  const date = new Date(iso);
  // Some ICU versions put a narrow no-break space before AM and PM.
  const time = timeFormat.format(date).replace(/\s/g, " ");
  return `${dateFormat.format(date)}, ${time}`;
}
