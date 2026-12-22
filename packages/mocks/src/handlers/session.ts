import type { StaffPaths } from "@sacco/api-client";
import { http, HttpResponse } from "msw";
import { DEV_ROLE_HEADER, DEV_SUSPENDED_HEADER, MOCK_API_ORIGIN } from "../constants";
import { DEV_ROLE_LIMITS, DEV_ROLE_PERMISSIONS, isDevRole } from "../dev-roles";
import { problem } from "../problem";
import type { Seed } from "../seed";

type SessionContext = StaffPaths["/api/v1/session"]["get"]["responses"]["200"]["content"]["application/json"];

export function sessionHandler(seed: Seed) {
  return http.get(`${MOCK_API_ORIGIN}/api/v1/session`, ({ request }) => {
    const role = request.headers.get(DEV_ROLE_HEADER);
    if (!isDevRole(role)) return problem(401, "AUTH_SESSION_REQUIRED", "Sign in to continue");
    if (request.headers.get(DEV_SUSPENDED_HEADER) === "1") return problem(403, "TEN_SUSPENDED", "This SACCO's access is suspended");

    const person = seed.staffFor(role);
    const body: SessionContext = {
      user: { id: person.id, fullName: person.fullName, fullNameAm: person.fullNameAm, roles: role === "NO_ACCESS" ? [] : [role] },
      tenant: seed.tenant,
      branch: seed.branch,
      businessDate: seed.businessDate,
      permissions: [...DEV_ROLE_PERMISSIONS[role]],
      amountLimits: DEV_ROLE_LIMITS[role] ?? [],
      pendingApprovalsCount: seed.pendingApprovalsFor(role),
    };
    return HttpResponse.json(body);
  });
}
