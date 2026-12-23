"use client";

import type { CalendarKind } from "@sacco/ui/sacco/date-text";
import { createContext, useContext, type ReactNode } from "react";

const CalendarContext = createContext<CalendarKind>("ethiopian");

/** The user's calendar choice (cookie, else the tenant default), for client components. */
export function CalendarProvider({ calendar, children }: { calendar: CalendarKind; children: ReactNode }) {
  return <CalendarContext.Provider value={calendar}>{children}</CalendarContext.Provider>;
}

export function useCalendar(): CalendarKind {
  return useContext(CalendarContext);
}
