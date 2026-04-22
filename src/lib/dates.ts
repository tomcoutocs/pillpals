import { eachDayOfInterval, endOfWeek, format, startOfWeek } from "date-fns";

/** Calendar date at UTC midnight (safe for Prisma `@db.Date`). */
export function utcCalendarDate(year: number, monthIndex: number, day: number): Date {
  return new Date(Date.UTC(year, monthIndex, day, 12, 0, 0, 0));
}

/** Today’s calendar date in the user’s local timezone, stored as UTC date-only. */
export function localTodayDate(): Date {
  const n = new Date();
  return utcCalendarDate(n.getFullYear(), n.getMonth(), n.getDate());
}

export function toLocalCalendarDate(d: Date): Date {
  return utcCalendarDate(d.getFullYear(), d.getMonth(), d.getDate());
}

export function formatISODate(d: Date): string {
  return format(d, "yyyy-MM-dd");
}

/** Monday-start week (Mon–Sun) for the weekly tracker. */
export function getMondayWeekInterval(anchor: Date): { start: Date; end: Date } {
  const start = startOfWeek(anchor, { weekStartsOn: 1 });
  const end = endOfWeek(anchor, { weekStartsOn: 1 });
  return { start, end };
}

export function eachDayOfMondayWeek(anchor: Date): Date[] {
  const { start, end } = getMondayWeekInterval(anchor);
  return eachDayOfInterval({ start, end }).map((d) =>
    utcCalendarDate(d.getFullYear(), d.getMonth(), d.getDate()),
  );
}

export function addCalendarDays(d: Date, days: number): Date {
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth();
  const day = d.getUTCDate();
  const next = new Date(Date.UTC(y, m, day + days, 12, 0, 0, 0));
  return next;
}
