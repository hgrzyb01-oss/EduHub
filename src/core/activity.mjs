export const DAY = 86400000;
export const RETENTION_DAYS = 90;

export function activitySlot(ms) {
  if (typeof ms !== "number" || !Number.isFinite(ms) || ms < 0) throw new Error("Invalid day");
  const day = Math.floor(ms / DAY);
  if (!Number.isSafeInteger(day)) throw new Error("Invalid day");
  return { ["d" + day % RETENTION_DAYS]: day };
}

export function hasActivity(slots, day) {
  if (!Number.isSafeInteger(day) || day < 0) return false;
  const value = slots?.["d" + day % RETENTION_DAYS];
  return typeof value?.toMillis === "function" && Math.floor(value.toMillis() / DAY) === day;
}

export function hasRecentActivity(slots, today, days) {
  if (!Number.isSafeInteger(today) || today < 0 || !Number.isInteger(days) || days < 1 || days > RETENTION_DAYS) return false;
  for (let i = 0; i < days; i++) {
    if (hasActivity(slots, today - i)) return true;
  }
  return false;
}
