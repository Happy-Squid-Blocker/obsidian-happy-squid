type CalendarDateFactory = (timestamp: number) => Date;
let dateFactory: CalendarDateFactory = (timestamp) => new Date(timestamp);

/** The device's clock normally; an account's clock during synchronous server reduction. */
export function calendarDate(timestamp: number): Date {
  return dateFactory(timestamp);
}

/** Never spans an await: independent requests cannot share a calendar context. */
export function withCalendarDate<T>(factory: CalendarDateFactory, reduce: () => T): T {
  const previous = dateFactory;
  dateFactory = factory;
  try {
    return reduce();
  } finally {
    dateFactory = previous;
  }
}
