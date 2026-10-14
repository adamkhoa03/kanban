const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

// "Oct 3"
export function shortDate(iso: string) {
  return new Date(iso).toLocaleDateString('en', {
    month: 'short',
    day: 'numeric',
  });
}

// "now", "2m", "3h", "2d", then the date (DESIGN section 7)
export function relativeTime(iso: string, now = new Date()) {
  const ago = now.getTime() - new Date(iso).getTime();
  if (ago < MINUTE) return 'now';
  if (ago < HOUR) return `${Math.floor(ago / MINUTE)}m`;
  if (ago < DAY) return `${Math.floor(ago / HOUR)}h`;
  if (ago < 7 * DAY) return `${Math.floor(ago / DAY)}d`;
  return shortDate(iso);
}
