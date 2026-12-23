import type { StaffPaths } from "@sacco/api-client";
import { http, HttpResponse } from "msw";
import { DEV_ROLE_HEADER, DEV_SANDBOX_HEADER, DEV_SUSPENDED_HEADER, MOCK_API_ORIGIN } from "../constants";
import { DEV_ROLE_LIMITS, DEV_ROLE_PERMISSIONS, isDevRole } from "../dev-roles";
import { problem } from "../problem";
import type { Seed } from "../seed";
import { canDecide } from "../store/change-requests";
import { getSandbox } from "../store/sandbox";

type SessionContext = StaffPaths["/api/v1/session"]["get"]["responses"]["200"]["content"]["application/json"];

export function sessionHandler(seed: Seed) {
  return http.get(`${MOCK_API_ORIGIN}/api/v1/session`, ({ request }) => {
    const role = request.headers.get(DEV_ROLE_HEADER);
    if (!isDevRole(role)) return problem(401, "AUTH_SESSION_REQUIRED", "Sign in to continue");
    if (request.headers.get(DEV_SUSPENDED_HEADER) === "1") return problem(403, "TEN_SUSPENDED", "This SACCO's access is suspended");

    const person = seed.staffFor(role);
    const permissions = DEV_ROLE_PERMISSIONS[role];
    const actor = { person: { id: person.id, name: person.fullName }, permissions, ip: "" };
    const sandbox = getSandbox(request.headers.get(DEV_SANDBOX_HEADER), seed);
    const body: SessionContext = {
      user: { id: person.id, fullName: person.fullName, fullNameAm: person.fullNameAm, roles: role === "NO_ACCESS" ? [] : [role] },
      tenant: seed.tenant,
      branch: seed.branch,
      businessDate: seed.businessDate,
      permissions: [...permissions],
      amountLimits: DEV_ROLE_LIMITS[role] ?? [],
      // Change requests this user may decide (loan approvals join when Module 4 adds them).
      pendingApprovalsCount: sandbox.changeRequests.filter((r) => canDecide(r, actor)).length,
    };
    return HttpResponse.json(body);
  });
}
