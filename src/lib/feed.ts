/** Whether the pet was already fed for the same calendar date as `today`. */
export function isFedForCalendarDay(
  lastFedAt: Date | string | null,
  today: Date,
): boolean {
  if (!lastFedAt) return false;
  const key =
    typeof lastFedAt === "string"
      ? lastFedAt.slice(0, 10)
      : lastFedAt.toISOString().slice(0, 10);
  return key === today.toISOString().slice(0, 10);
}
