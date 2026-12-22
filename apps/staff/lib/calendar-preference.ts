import type { CalendarKind } from "@sacco/ui/sacco/date-text";
import { cookies } from "next/headers";
import type { SessionContext } from "./permissions";

/** The user's calendar choice; the tenant's display calendar applies until they choose. */
export const CALENDAR_COOKIE = "sacco_calendar";

export function calendarFromCookie(value: string | undefined, tenantDefault: SessionContext["tenant"]["displayCalendar"]): CalendarKind {
  if (value === "ethiopian" || value === "gregorian") return value;
  return tenantDefault === "GREGORIAN" ? "gregorian" : "ethiopian";
}

export async function getCalendarPreference(session: SessionContext): Promise<CalendarKind> {
  const jar = await cookies();
  return calendarFromCookie(jar.get(CALENDAR_COOKIE)?.value, session.tenant.displayCalendar);
}
