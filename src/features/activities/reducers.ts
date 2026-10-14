import type { Activity } from './types';

const byTime = (a: Activity, b: Activity) =>
  a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0;

// Idempotent: a repeated realtime event adds nothing
export function upsertActivity(activities: Activity[], activity: Activity) {
  const exists = activities.some((existing) => existing.id === activity.id);
  const next = exists
    ? activities.map((existing) =>
        existing.id === activity.id ? activity : existing,
      )
    : [...activities, activity];
  return next.sort(byTime);
}
