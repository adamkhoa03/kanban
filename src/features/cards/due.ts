const DAY = 24 * 60 * 60 * 1000;

export type DueTone = 'overdue' | 'soon' | 'normal';

export type Due = {
  // Short form for the card face: "Today", "Tomorrow", "Oct 3", "Overdue by 2d"
  label: string;
  // Amber inside the next 24 hours, red once the time has passed
  tone: DueTone;
  // Full date and time for the tooltip
  full: string;
};

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

export function describeDue(dueAt: string, now = new Date()): Due {
  const due = new Date(dueAt);
  const full = due.toLocaleString('en', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  const left = due.getTime() - now.getTime();

  if (left < 0) {
    const days = Math.floor(-left / DAY);
    return {
      label: days === 0 ? 'Overdue' : `Overdue by ${days}d`,
      tone: 'overdue',
      full,
    };
  }

  const tone: DueTone = left < DAY ? 'soon' : 'normal';
  if (sameDay(due, now)) return { label: 'Today', tone, full };
  if (sameDay(due, new Date(now.getTime() + DAY)))
    return { label: 'Tomorrow', tone, full };
  return {
    label: due.toLocaleDateString('en', {
      month: 'short',
      day: 'numeric',
      year: due.getFullYear() === now.getFullYear() ? undefined : 'numeric',
    }),
    tone,
    full,
  };
}
