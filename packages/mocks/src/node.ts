import { setupServer } from "msw/node";
import { createStaffHandlers } from "./index";

/** Intercepts the staff server's own fetch calls to MOCK_API_ORIGIN (registered in apps/staff/instrumentation.ts). */
export const mockServer = setupServer(...createStaffHandlers());
