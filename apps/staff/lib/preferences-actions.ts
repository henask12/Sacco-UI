"use server";

import { cookies } from "next/headers";
import { CALENDAR_COOKIE } from "./calendar-preference";

/** Saves the user's calendar choice for a year. */
export async function setCalendarPreference(calendar: string) {
  if (calendar !== "ethiopian" && calendar !== "gregorian") throw new Error(`Unknown calendar "${calendar}"`);
  const jar = await cookies();
  jar.set(CALENDAR_COOKIE, calendar, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 365 });
}
