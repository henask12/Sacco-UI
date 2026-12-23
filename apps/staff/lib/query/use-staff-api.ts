"use client";

import { useMemo } from "react";
import { createBrowserStaffApi } from "@/lib/browser-api";

/** The typed staff client for this page (through the BFF proxy). */
export function useStaffApi() {
  return useMemo(() => createBrowserStaffApi(), []);
}

export type BrowserStaffApi = ReturnType<typeof createBrowserStaffApi>;
