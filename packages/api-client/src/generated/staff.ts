// GENERATED from specs/staff-v1.json by scripts/generate.mjs — do not edit.
export interface paths {
    "/api/v1/session": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Who is signed in, where they work and what they may do
         * @description Identity, tenant and branch come from the access token only. Permissions are resolved on the server for every request (docs/15 §9).
         */
        get: operations["getSession"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        SessionContext: {
            user: components["schemas"]["SessionUser"];
            tenant: components["schemas"]["Tenant"];
            branch: components["schemas"]["Branch"];
            /**
             * Format: date
             * @description The tenant's accounting date (ISO, Gregorian)
             */
            businessDate: string;
            /** @description Permission codes such as members.view */
            permissions: string[];
            amountLimits: components["schemas"]["AmountLimit"][];
            /** @description Changes waiting for this user's approval */
            pendingApprovalsCount: number;
        };
        SessionUser: {
            /** Format: uuid */
            id: string;
            fullName: string;
            fullNameAm?: string;
            /** @description Role codes such as TELLER */
            roles: string[];
        };
        Tenant: {
            /** Format: uuid */
            id: string;
            code: string;
            nameEn: string;
            nameAm: string;
            /** Format: uri */
            logoUrl?: string;
            /** @description CSS colour for tenant branding, e.g. oklch(0.46 0.1 162) */
            primaryColor?: string;
            /** @enum {string} */
            defaultLanguage: "en" | "am";
            /** @enum {string} */
            displayCalendar: "ETHIOPIAN" | "GREGORIAN";
        };
        Branch: {
            /** Format: uuid */
            id: string;
            code: string;
            nameEn: string;
            nameAm: string;
        };
        AmountLimit: {
            permission: string;
            /** @description ETB amount as a decimal string */
            maxAmount: string;
        };
        ProblemDetails: {
            type?: string;
            title: string;
            status: number;
            detail?: string;
            code: string;
            traceId?: string;
            errors?: {
                [key: string]: string[];
            };
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    getSession: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The signed-in staff user's context */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SessionContext"];
                };
            };
            /** @description Not signed in or the session has expired (code AUTH_SESSION_REQUIRED or AUTH_SESSION_EXPIRED) */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetails"];
                };
            };
            /** @description Signed in but not a staff user of an active tenant (code AUTH_FORBIDDEN or TEN_SUSPENDED) */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetails"];
                };
            };
        };
    };
}
