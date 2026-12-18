import { calendarDate } from "./calendar";
import { calendarDayKey, dayKeyStart } from "./day-key";

/**
 * The Happy Squid day, which the codebase calls the LOGICAL day.
 *
 * A day in Happy Squid does not end at midnight. It ends at the usage reset
 * time, the Model's `usageResetTime`, which is "04:00" unless the user changed
 * it. People stay up past midnight, and an evening that runs until 2 AM is still
 * that evening. So the small hours belong to the day before: Monday runs from
 * Monday 04:00 to Tuesday 04:00.
 *
 * Everything measured per day uses this day: the day rollup and its summary,
 * Free Time buckets and usage limits, the emergency valve, the session list,
 * Task Goals and the day records notes read, and the Time Tracking calendar. New code that asks "which day is this moment in?",
 * or turns a day and a typed clock time into a moment, should use the functions
 * here with the user's `usageResetTime`. Then it fits the rest of the product
 * without any extra work.
 *
 * Until 2026-12-10 Task Goals counted calendar days from midnight instead. The
 * server's twin of this module is in
 * supabase/migrations/20261210120000_task_goal_logical_day.sql. Plain calendar
 * dates, which start at midnight, live in ./day-key.ts.
 *
 * Every function here steps through the calendar instead of adding 24 hours.
 * A day on which the clock changes for daylight saving is 23 or 25 hours long,
 * and it is still one day.
 */

/** The moment the logical day containing `timestamp` starts. */
export function logicalDayStart(timestamp: number, resetTime: string): number {
  const [h, m] = resetTime.split(":").map((n) => parseInt(n, 10));
  const d = calendarDate(timestamp);
  d.setHours(h || 0, m || 0, 0, 0);
  if (d.getTime() > timestamp) d.setDate(d.getDate() - 1);
  return d.getTime();
}

/**
 * The logical day containing `timestamp`, as the "YYYY-MM-DD" date it starts
 * on. With the default reset time, Tuesday 01:00 gives Monday's date.
 */
export function logicalDayKey(timestamp: number, resetTime: string): string {
  const start = logicalDayStart(timestamp, resetTime);
  return calendarDayKey(start, calendarDate(start));
}

/** The moment the logical day after the one containing `timestamp` starts. */
export function nextLogicalDayStart(timestamp: number, resetTime: string): number {
  return addCalendarDays(logicalDayStart(timestamp, resetTime), 1);
}

/**
 * The moment the clock reads `clock` ("HH:MM") during the logical day that
 * starts on the date `day`. A clock time earlier than the reset time is in the
 * small hours after that day's evening, so it falls on the next calendar date.
 * With the default reset time, "01:00" on Monday is the night between Monday
 * and Tuesday. The answer is null when either field does not hold a whole date
 * or time.
 */
export function atLogicalClock(day: string, clock: string, resetTime: string): number | null {
  const onSameDate = atClockOnDate(day, clock);
  const dayStart = atClockOnDate(day, resetTime);
  if (onSameDate === null || dayStart === null) return null;
  return onSameDate >= dayStart ? onSameDate : addCalendarDays(onSameDate, 1);
}

function atClockOnDate(date: string, clock: string): number | null {
  const midnight = dayKeyStart(date);
  const match = /^(\d{1,2}):(\d{2})$/.exec(clock);
  if (midnight === null || !match) return null;
  const moment = calendarDate(midnight);
  moment.setHours(Number(match[1]), Number(match[2]), 0, 0);
  return moment.getTime();
}

/** The same clock time `days` calendar days after `timestamp`. */
export function addCalendarDays(timestamp: number, days: number): number {
  const date = calendarDate(timestamp);
  date.setDate(date.getDate() + days);
  return date.getTime();
}

/** Free Time and the free plan's task allowance start on Sunday. Task goals
 *  start on Monday. Before the reset time the previous day still applies. */
export function logicalWeekStart(now: number, resetTime: string, startsOn: "sunday" | "monday" = "sunday"): number {
  const day = logicalDayStart(now, resetTime);
  if (startsOn === "monday") return mondayAtResetTime(day, resetTime);
  const d = calendarDate(day);
  d.setDate(d.getDate() - d.getDay()); // getDay() returns 0 on Sunday, so this steps back to Sunday.
  return d.getTime();
}

/** The reset time on the Monday of the calendar week that contains
 *  `timestamp`. The Time Tracking calendar starts its week here. */
export function mondayAtResetTime(timestamp: number, resetTime: string): number {
  const d = calendarDate(timestamp);
  const dayIndex = (d.getDay() + 6) % 7;
  const [h, m] = resetTime.split(":").map((n) => parseInt(n, 10));
  d.setDate(d.getDate() - dayIndex);
  d.setHours(h || 0, m || 0, 0, 0);
  return d.getTime();
}
