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
    "/api/v1/approvals": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Change requests: to decide, mine, or all */
        get: operations["listApprovals"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/approvals/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** One change request with its field changes */
        get: operations["getApproval"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/approvals/{id}/approve": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Approve: the change takes effect */
        post: operations["approveApproval"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/approvals/{id}/reject": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Reject, with a reason */
        post: operations["rejectApproval"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/approvals/{id}/return": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Return for correction, with a reason */
        post: operations["returnApproval"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/audit": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** History of one record, newest first (FR-SEC-004) */
        get: operations["listAudit"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tenant-settings": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The SACCO's settings (docs/02 §2) */
        get: operations["getTenantSettings"];
        /** Change settings (needs approval) */
        put: operations["updateTenantSettings"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/branches": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List branches */
        get: operations["listBranchs"];
        put?: never;
        /** Add (needs approval) */
        post: operations["createBranch"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/branches/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** One record */
        get: operations["getBranch"];
        /** Change (needs approval) */
        put: operations["updateBranch"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/branches/{id}/activate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Activate (needs approval) */
        post: operations["activateBranch"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/branches/{id}/deactivate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Deactivate (needs approval) */
        post: operations["deactivateBranch"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/reference-lists/{list}/items": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List reference lists */
        get: operations["listReferenceItems"];
        put?: never;
        /** Add (needs approval) */
        post: operations["createReferenceItem"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/reference-lists/{list}/items/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** One record */
        get: operations["getReferenceItem"];
        /** Change (needs approval) */
        put: operations["updateReferenceItem"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/reference-lists/{list}/items/{id}/activate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Activate (needs approval) */
        post: operations["activateReferenceItem"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/reference-lists/{list}/items/{id}/deactivate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Deactivate (needs approval) */
        post: operations["deactivateReferenceItem"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/lookups/regions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Regions for selects */
        get: operations["lookupRegions"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/lookups/zones": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Zones for selects */
        get: operations["lookupZones"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/lookups/woredas": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Woredas for selects */
        get: operations["lookupWoredas"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/lookups/staff": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Staff for selects */
        get: operations["lookupStaff"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/holidays": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Holidays in a date range (at most 400 days) */
        get: operations["listHolidays"];
        put?: never;
        /** Add (needs approval) */
        post: operations["createHoliday"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/holidays/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** One holiday as stored (its base date, not an occurrence) with the ETag for If-Match */
        get: operations["getHoliday"];
        /** Change (needs approval) */
        put: operations["updateHoliday"];
        post?: never;
        /** Remove (needs approval) */
        delete: operations["deleteHoliday"];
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
        /** @description A fraction as a decimal string, 0 to 1 ("0.150000" = 15%). Never a number (docs/13 §5). */
        Rate: string;
        PersonRef: {
            /** Format: uuid */
            id: string;
            name: string;
        };
        /** @enum {string} */
        ChangeAction: "CREATE" | "UPDATE" | "ACTIVATE" | "DEACTIVATE" | "DELETE";
        /** @enum {string} */
        ChangeStatus: "PENDING" | "APPROVED" | "REJECTED" | "RETURNED";
        /** @enum {string} */
        ChangeEntityType: "TENANT_SETTINGS" | "BRANCH" | "REFERENCE_ITEM" | "HOLIDAY";
        PendingChange: {
            /** Format: uuid */
            changeRequestId: string;
            action: components["schemas"]["ChangeAction"];
            /** Format: date-time */
            submittedAt: string;
            maker: components["schemas"]["PersonRef"];
        };
        /** @description Answer to every settings write: the change waits for a second user's approval (FR-MD-016). */
        ChangeRequestRef: {
            /** Format: uuid */
            changeRequestId: string;
            /** @enum {string} */
            status: "PENDING";
        };
        /** @enum {string} */
        FieldType: "TEXT" | "CODE" | "DATE" | "MONTH_DAY" | "RATE" | "BOOLEAN" | "INTEGER" | "WEEKDAYS" | "REFERENCE";
        /** @description One changed field. Raw values as strings; REFERENCE values carry labels in the request language. MONTH_DAY is an Ethiopian "MM-DD"; WEEKDAYS a comma list of Weekday. */
        FieldChange: {
            field: string;
            type: components["schemas"]["FieldType"];
            before: string | null;
            after: string | null;
            beforeLabel?: string | null;
            afterLabel?: string | null;
        };
        ChangeRequestSummary: {
            /** Format: uuid */
            id: string;
            entityType: components["schemas"]["ChangeEntityType"];
            /** Format: uuid */
            entityId: string;
            entityLabel: string;
            action: components["schemas"]["ChangeAction"];
            status: components["schemas"]["ChangeStatus"];
            maker: components["schemas"]["PersonRef"];
            /** Format: date-time */
            submittedAt: string;
            /** @description Pending, the caller is not the maker and holds masterdata.approve. The API enforces the same rule. */
            canDecide: boolean;
        };
        ChangeRequest: {
            /** Format: uuid */
            id: string;
            entityType: components["schemas"]["ChangeEntityType"];
            /** Format: uuid */
            entityId: string;
            entityLabel: string;
            action: components["schemas"]["ChangeAction"];
            status: components["schemas"]["ChangeStatus"];
            maker: components["schemas"]["PersonRef"];
            /** Format: date-time */
            submittedAt: string;
            /** @description Pending, the caller is not the maker and holds masterdata.approve. The API enforces the same rule. */
            canDecide: boolean;
            changes: components["schemas"]["FieldChange"][];
            makerComment?: string | null;
            checker?: components["schemas"]["PersonRef"] | null;
            /** Format: date-time */
            decidedAt?: string | null;
            decisionComment?: string | null;
        };
        ChangeRequestSummaryPage: {
            items: components["schemas"]["ChangeRequestSummary"][];
            totalCount: number;
        };
        /** @description Reject and return need a comment of 1 to 500 characters (422 APR_COMMENT_REQUIRED). */
        DecisionInput: {
            comment?: string;
        };
        /** @enum {string} */
        AuditAction: "SUBMIT" | "APPROVE" | "REJECT" | "RETURN";
        AuditEntry: {
            /** Format: uuid */
            id: string;
            /** Format: date-time */
            at: string;
            actor: components["schemas"]["PersonRef"];
            action: components["schemas"]["AuditAction"];
            ip: string;
            /** Format: uuid */
            changeRequestId: string;
            changes: components["schemas"]["FieldChange"][];
        };
        AuditPage: {
            items: components["schemas"]["AuditEntry"][];
            nextCursor: string | null;
        };
        /** @enum {string} */
        Calendar: "ETHIOPIAN" | "GREGORIAN";
        /** @enum {string} */
        PagumeRule: "SKIP_PAGUME";
        /** @enum {string} */
        RoundingMode: "HALF_UP" | "HALF_EVEN";
        /** @enum {string} */
        DayCountBasis: "ACTUAL_365" | "ACTUAL_360" | "THIRTY_360";
        /** @enum {string} */
        Weekday: "MON" | "TUE" | "WED" | "THU" | "FRI" | "SAT" | "SUN";
        /** @enum {string} */
        HolidayShiftRule: "NEXT_WORKING_DAY" | "PREVIOUS_WORKING_DAY" | "NO_SHIFT";
        /** @enum {string} */
        AccountingBasis: "ACCRUAL" | "CASH";
        /** @enum {string} */
        RecordStatus: "PENDING_APPROVAL" | "ACTIVE" | "INACTIVE";
        /** @enum {string} */
        ReferenceListCode: "MEMBER_CATEGORY" | "KYC_DOCUMENT_TYPE" | "RELATIONSHIP_TYPE" | "OCCUPATION" | "LOAN_PURPOSE" | "COLLATERAL_TYPE" | "EXIT_REASON" | "REJECTION_REASON" | "REVERSAL_REASON" | "HOLD_REASON";
        /** @enum {string} */
        HolidayRecurrence: "NONE" | "YEARLY_ETHIOPIAN" | "YEARLY_GREGORIAN";
        TenantProfile: {
            nameEn: string;
            nameAm: string;
            legalName: string;
            registrationNumber: string;
            /** @enum {string} */
            registeringAuthority: "FEDERAL" | "REGIONAL";
            region: string;
            address: string;
            contactPhone: string;
            contactEmail?: string | null;
            /** @enum {string} */
            status: "ACTIVE" | "SUSPENDED" | "CLOSED";
        };
        TenantSettingsInput: {
            displayCalendar: components["schemas"]["Calendar"];
            /** @description Ethiopian month-day, e.g. "11-01" = Hamle 1 */
            fiscalYearStart: string;
            scheduleCalendar: components["schemas"]["Calendar"];
            roundingMode: components["schemas"]["RoundingMode"];
            dayCountBasis: components["schemas"]["DayCountBasis"];
            workingDays: components["schemas"]["Weekday"][];
            holidayShiftRule: components["schemas"]["HolidayShiftRule"];
            accountingBasis: components["schemas"]["AccountingBasis"];
            /** @enum {string} */
            defaultLanguage: "en" | "am";
            withholdingTaxOnInterest: components["schemas"]["Rate"] | null;
            withholdingTaxOnDividend: components["schemas"]["Rate"] | null;
            statutoryReserveRate: components["schemas"]["Rate"];
            loanableFundsCapRate: components["schemas"]["Rate"];
        };
        TenantSettings: {
            displayCalendar: components["schemas"]["Calendar"];
            /** @description Ethiopian month-day, e.g. "11-01" = Hamle 1 */
            fiscalYearStart: string;
            scheduleCalendar: components["schemas"]["Calendar"];
            roundingMode: components["schemas"]["RoundingMode"];
            dayCountBasis: components["schemas"]["DayCountBasis"];
            workingDays: components["schemas"]["Weekday"][];
            holidayShiftRule: components["schemas"]["HolidayShiftRule"];
            accountingBasis: components["schemas"]["AccountingBasis"];
            /** @enum {string} */
            defaultLanguage: "en" | "am";
            withholdingTaxOnInterest: components["schemas"]["Rate"] | null;
            withholdingTaxOnDividend: components["schemas"]["Rate"] | null;
            statutoryReserveRate: components["schemas"]["Rate"];
            loanableFundsCapRate: components["schemas"]["Rate"];
            profile: components["schemas"]["TenantProfile"];
            /** @enum {string} */
            baseCurrency: "ETB";
            /** @enum {integer} */
            currencyDecimals: 2;
            pagumeRule: components["schemas"]["PagumeRule"];
            /** Format: date */
            businessDate: string;
            pendingChange: components["schemas"]["PendingChange"] | null;
        };
        BranchInput: {
            code: string;
            nameEn: string;
            nameAm: string;
            /** Format: uuid */
            regionId: string;
            /** Format: uuid */
            zoneId?: string | null;
            /** Format: uuid */
            woredaId?: string | null;
            kebele?: string | null;
            phone?: string | null;
            /** Format: uuid */
            managerId?: string | null;
        };
        /** @description A branch as settings screens see it (the session's Branch is a short summary). */
        BranchRecord: {
            code: string;
            nameEn: string;
            nameAm: string;
            /** Format: uuid */
            regionId: string;
            /** Format: uuid */
            zoneId?: string | null;
            /** Format: uuid */
            woredaId?: string | null;
            kebele?: string | null;
            phone?: string | null;
            /** Format: uuid */
            managerId?: string | null;
            /** Format: uuid */
            id: string;
            regionLabel: string;
            zoneLabel?: string | null;
            woredaLabel?: string | null;
            manager?: components["schemas"]["PersonRef"] | null;
            status: components["schemas"]["RecordStatus"];
            codeInUse: boolean;
            pendingChange: components["schemas"]["PendingChange"] | null;
        };
        BranchPage: {
            items: components["schemas"]["BranchRecord"][];
            totalCount: number;
        };
        LookupItem: {
            /** Format: uuid */
            id: string;
            label: string;
        };
        ReferenceItemInput: {
            code: string;
            nameEn: string;
            nameAm: string;
            sortOrder: number;
            /** @description KYC_DOCUMENT_TYPE only */
            isMandatory?: boolean;
            /** @description KYC_DOCUMENT_TYPE only */
            hasExpiry?: boolean;
            /** @description COLLATERAL_TYPE only */
            defaultHaircutRate?: components["schemas"]["Rate"] | null;
        };
        ReferenceItem: {
            code: string;
            nameEn: string;
            nameAm: string;
            sortOrder: number;
            /** @description KYC_DOCUMENT_TYPE only */
            isMandatory?: boolean;
            /** @description KYC_DOCUMENT_TYPE only */
            hasExpiry?: boolean;
            /** @description COLLATERAL_TYPE only */
            defaultHaircutRate?: components["schemas"]["Rate"] | null;
            /** Format: uuid */
            id: string;
            status: components["schemas"]["RecordStatus"];
            codeInUse: boolean;
            pendingChange: components["schemas"]["PendingChange"] | null;
        };
        ReferenceItemPage: {
            items: components["schemas"]["ReferenceItem"][];
            totalCount: number;
        };
        HolidayInput: {
            /** Format: date */
            date: string;
            nameEn: string;
            nameAm: string;
            recurrence: components["schemas"]["HolidayRecurrence"];
        };
        /** @description For a recurring holiday, date is its occurrence inside the requested range. */
        Holiday: {
            /** Format: date */
            date: string;
            nameEn: string;
            nameAm: string;
            recurrence: components["schemas"]["HolidayRecurrence"];
            /** Format: uuid */
            id: string;
            /** @enum {string} */
            status: "PENDING_APPROVAL" | "ACTIVE";
            pendingChange: components["schemas"]["PendingChange"] | null;
        };
        HolidayList: {
            items: components["schemas"]["Holiday"][];
        };
    };
    responses: {
        /** @description Validation failed (code VALIDATION_FAILED, field messages in errors) */
        BadRequest: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/problem+json": components["schemas"]["ProblemDetails"];
            };
        };
        /** @description Not signed in or session expired (AUTH_SESSION_REQUIRED, AUTH_SESSION_EXPIRED) */
        Unauthorized: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/problem+json": components["schemas"]["ProblemDetails"];
            };
        };
        /** @description Missing permission (AUTH_FORBIDDEN) */
        Forbidden: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/problem+json": components["schemas"]["ProblemDetails"];
            };
        };
        /** @description No such record */
        NotFound: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/problem+json": components["schemas"]["ProblemDetails"];
            };
        };
        /** @description The record changed since it was read (PRECONDITION_FAILED) */
        PreconditionFailed: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/problem+json": components["schemas"]["ProblemDetails"];
            };
        };
        /** @description If-Match is missing (PRECONDITION_REQUIRED) */
        PreconditionRequired: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/problem+json": components["schemas"]["ProblemDetails"];
            };
        };
    };
    parameters: {
        /** @description The ETag from the last read (docs/13 §8). */
        IfMatch: string;
        /** @description One key per user action; a repeat returns the first answer (docs/13 §8). */
        IdempotencyKey: string;
        Page: number;
        PageSize: number;
    };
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
    listApprovals: {
        parameters: {
            query?: {
                view?: "TO_DECIDE" | "MINE" | "ALL";
                status?: components["schemas"]["ChangeStatus"];
                entityType?: components["schemas"]["ChangeEntityType"];
                page?: components["parameters"]["Page"];
                pageSize?: components["parameters"]["PageSize"];
                sort?: "submittedAt" | "-submittedAt";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A page of change requests */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ChangeRequestSummaryPage"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
        };
    };
    getApproval: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The change request */
            200: {
                headers: {
                    ETag?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ChangeRequest"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
        };
    };
    approveApproval: {
        parameters: {
            query?: never;
            header: {
                /** @description The ETag from the last read (docs/13 §8). */
                "If-Match": components["parameters"]["IfMatch"];
                /** @description One key per user action; a repeat returns the first answer (docs/13 §8). */
                "Idempotency-Key": components["parameters"]["IdempotencyKey"];
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DecisionInput"];
            };
        };
        responses: {
            /** @description The decided change request */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ChangeRequest"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            /** @description APR_ALREADY_DECIDED */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetails"];
                };
            };
            412: components["responses"]["PreconditionFailed"];
            /** @description APR_SELF_APPROVAL or APR_COMMENT_REQUIRED */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetails"];
                };
            };
        };
    };
    rejectApproval: {
        parameters: {
            query?: never;
            header: {
                /** @description The ETag from the last read (docs/13 §8). */
                "If-Match": components["parameters"]["IfMatch"];
                /** @description One key per user action; a repeat returns the first answer (docs/13 §8). */
                "Idempotency-Key": components["parameters"]["IdempotencyKey"];
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DecisionInput"];
            };
        };
        responses: {
            /** @description The decided change request */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ChangeRequest"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            /** @description APR_ALREADY_DECIDED */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetails"];
                };
            };
            412: components["responses"]["PreconditionFailed"];
            /** @description APR_SELF_APPROVAL or APR_COMMENT_REQUIRED */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetails"];
                };
            };
        };
    };
    returnApproval: {
        parameters: {
            query?: never;
            header: {
                /** @description The ETag from the last read (docs/13 §8). */
                "If-Match": components["parameters"]["IfMatch"];
                /** @description One key per user action; a repeat returns the first answer (docs/13 §8). */
                "Idempotency-Key": components["parameters"]["IdempotencyKey"];
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DecisionInput"];
            };
        };
        responses: {
            /** @description The decided change request */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ChangeRequest"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            /** @description APR_ALREADY_DECIDED */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetails"];
                };
            };
            412: components["responses"]["PreconditionFailed"];
            /** @description APR_SELF_APPROVAL or APR_COMMENT_REQUIRED */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetails"];
                };
            };
        };
    };
    listAudit: {
        parameters: {
            query: {
                entityType: components["schemas"]["ChangeEntityType"];
                entityId: string;
                limit?: number;
                cursor?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A page of history entries */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AuditPage"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
        };
    };
    getTenantSettings: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Settings */
            200: {
                headers: {
                    ETag?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TenantSettings"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
        };
    };
    updateTenantSettings: {
        parameters: {
            query?: never;
            header: {
                /** @description The ETag from the last read (docs/13 §8). */
                "If-Match": components["parameters"]["IfMatch"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TenantSettingsInput"];
            };
        };
        responses: {
            /** @description Sent for approval; nothing changes until another user approves it */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ChangeRequestRef"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            /** @description MD_CHANGE_PENDING */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetails"];
                };
            };
            412: components["responses"]["PreconditionFailed"];
            /** @description MD_NO_CHANGES */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetails"];
                };
            };
            428: components["responses"]["PreconditionRequired"];
        };
    };
    listBranchs: {
        parameters: {
            query?: {
                status?: components["schemas"]["RecordStatus"];
                search?: string;
                page?: components["parameters"]["Page"];
                pageSize?: components["parameters"]["PageSize"];
                sort?: "code" | "-code" | "nameEn" | "-nameEn";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A page */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BranchPage"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
        };
    };
    createBranch: {
        parameters: {
            query?: never;
            header: {
                /** @description One key per user action; a repeat returns the first answer (docs/13 §8). */
                "Idempotency-Key": components["parameters"]["IdempotencyKey"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["BranchInput"];
            };
        };
        responses: {
            /** @description Sent for approval; nothing changes until another user approves it */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ChangeRequestRef"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            /** @description BR_CODE_TAKEN */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetails"];
                };
            };
            /** @description VALIDATION_FAILED */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetails"];
                };
            };
        };
    };
    getBranch: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The record */
            200: {
                headers: {
                    ETag?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BranchRecord"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
        };
    };
    updateBranch: {
        parameters: {
            query?: never;
            header: {
                /** @description The ETag from the last read (docs/13 §8). */
                "If-Match": components["parameters"]["IfMatch"];
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["BranchInput"];
            };
        };
        responses: {
            /** @description Sent for approval; nothing changes until another user approves it */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ChangeRequestRef"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            /** @description MD_CHANGE_PENDING */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetails"];
                };
            };
            412: components["responses"]["PreconditionFailed"];
            /** @description MD_CODE_LOCKED or MD_NO_CHANGES */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetails"];
                };
            };
            428: components["responses"]["PreconditionRequired"];
        };
    };
    activateBranch: {
        parameters: {
            query?: never;
            header: {
                /** @description The ETag from the last read (docs/13 §8). */
                "If-Match": components["parameters"]["IfMatch"];
                /** @description One key per user action; a repeat returns the first answer (docs/13 §8). */
                "Idempotency-Key": components["parameters"]["IdempotencyKey"];
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Sent for approval; nothing changes until another user approves it */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ChangeRequestRef"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            /** @description MD_CHANGE_PENDING */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetails"];
                };
            };
            412: components["responses"]["PreconditionFailed"];
            428: components["responses"]["PreconditionRequired"];
        };
    };
    deactivateBranch: {
        parameters: {
            query?: never;
            header: {
                /** @description The ETag from the last read (docs/13 §8). */
                "If-Match": components["parameters"]["IfMatch"];
                /** @description One key per user action; a repeat returns the first answer (docs/13 §8). */
                "Idempotency-Key": components["parameters"]["IdempotencyKey"];
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Sent for approval; nothing changes until another user approves it */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ChangeRequestRef"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            /** @description MD_CHANGE_PENDING */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetails"];
                };
            };
            412: components["responses"]["PreconditionFailed"];
            428: components["responses"]["PreconditionRequired"];
        };
    };
    listReferenceItems: {
        parameters: {
            query?: {
                status?: components["schemas"]["RecordStatus"];
                page?: components["parameters"]["Page"];
                pageSize?: components["parameters"]["PageSize"];
                sort?: "sortOrder" | "code" | "-code" | "nameEn";
            };
            header?: never;
            path: {
                list: components["schemas"]["ReferenceListCode"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A page */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ReferenceItemPage"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
        };
    };
    createReferenceItem: {
        parameters: {
            query?: never;
            header: {
                /** @description One key per user action; a repeat returns the first answer (docs/13 §8). */
                "Idempotency-Key": components["parameters"]["IdempotencyKey"];
            };
            path: {
                list: components["schemas"]["ReferenceListCode"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReferenceItemInput"];
            };
        };
        responses: {
            /** @description Sent for approval; nothing changes until another user approves it */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ChangeRequestRef"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            /** @description REF_CODE_TAKEN */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetails"];
                };
            };
            /** @description REF_FIELD_NOT_ALLOWED */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetails"];
                };
            };
        };
    };
    getReferenceItem: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                list: components["schemas"]["ReferenceListCode"];
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The record */
            200: {
                headers: {
                    ETag?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ReferenceItem"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
        };
    };
    updateReferenceItem: {
        parameters: {
            query?: never;
            header: {
                /** @description The ETag from the last read (docs/13 §8). */
                "If-Match": components["parameters"]["IfMatch"];
            };
            path: {
                list: components["schemas"]["ReferenceListCode"];
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReferenceItemInput"];
            };
        };
        responses: {
            /** @description Sent for approval; nothing changes until another user approves it */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ChangeRequestRef"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            /** @description MD_CHANGE_PENDING */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetails"];
                };
            };
            412: components["responses"]["PreconditionFailed"];
            /** @description MD_CODE_LOCKED or MD_NO_CHANGES */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetails"];
                };
            };
            428: components["responses"]["PreconditionRequired"];
        };
    };
    activateReferenceItem: {
        parameters: {
            query?: never;
            header: {
                /** @description The ETag from the last read (docs/13 §8). */
                "If-Match": components["parameters"]["IfMatch"];
                /** @description One key per user action; a repeat returns the first answer (docs/13 §8). */
                "Idempotency-Key": components["parameters"]["IdempotencyKey"];
            };
            path: {
                list: components["schemas"]["ReferenceListCode"];
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Sent for approval; nothing changes until another user approves it */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ChangeRequestRef"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            /** @description MD_CHANGE_PENDING */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetails"];
                };
            };
            412: components["responses"]["PreconditionFailed"];
            428: components["responses"]["PreconditionRequired"];
        };
    };
    deactivateReferenceItem: {
        parameters: {
            query?: never;
            header: {
                /** @description The ETag from the last read (docs/13 §8). */
                "If-Match": components["parameters"]["IfMatch"];
                /** @description One key per user action; a repeat returns the first answer (docs/13 §8). */
                "Idempotency-Key": components["parameters"]["IdempotencyKey"];
            };
            path: {
                list: components["schemas"]["ReferenceListCode"];
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Sent for approval; nothing changes until another user approves it */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ChangeRequestRef"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            /** @description MD_CHANGE_PENDING */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetails"];
                };
            };
            412: components["responses"]["PreconditionFailed"];
            428: components["responses"]["PreconditionRequired"];
        };
    };
    lookupRegions: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Items */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LookupItem"][];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
        };
    };
    lookupZones: {
        parameters: {
            query: {
                regionId: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Items */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LookupItem"][];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
        };
    };
    lookupWoredas: {
        parameters: {
            query: {
                zoneId: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Items */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LookupItem"][];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
        };
    };
    lookupStaff: {
        parameters: {
            query?: {
                search?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Items */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LookupItem"][];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
        };
    };
    listHolidays: {
        parameters: {
            query: {
                from: string;
                to: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Holidays */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HolidayList"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            /** @description HOL_RANGE_TOO_LONG */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetails"];
                };
            };
        };
    };
    createHoliday: {
        parameters: {
            query?: never;
            header: {
                /** @description One key per user action; a repeat returns the first answer (docs/13 §8). */
                "Idempotency-Key": components["parameters"]["IdempotencyKey"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["HolidayInput"];
            };
        };
        responses: {
            /** @description Sent for approval; nothing changes until another user approves it */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ChangeRequestRef"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            /** @description HOL_DATE_TAKEN */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetails"];
                };
            };
        };
    };
    getHoliday: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The holiday */
            200: {
                headers: {
                    ETag?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Holiday"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
        };
    };
    updateHoliday: {
        parameters: {
            query?: never;
            header: {
                /** @description The ETag from the last read (docs/13 §8). */
                "If-Match": components["parameters"]["IfMatch"];
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["HolidayInput"];
            };
        };
        responses: {
            /** @description Sent for approval; nothing changes until another user approves it */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ChangeRequestRef"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            /** @description MD_CHANGE_PENDING */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetails"];
                };
            };
            412: components["responses"]["PreconditionFailed"];
            /** @description MD_NO_CHANGES */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetails"];
                };
            };
            428: components["responses"]["PreconditionRequired"];
        };
    };
    deleteHoliday: {
        parameters: {
            query?: never;
            header: {
                /** @description The ETag from the last read (docs/13 §8). */
                "If-Match": components["parameters"]["IfMatch"];
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Sent for approval; nothing changes until another user approves it */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ChangeRequestRef"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            /** @description MD_CHANGE_PENDING */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ProblemDetails"];
                };
            };
            412: components["responses"]["PreconditionFailed"];
            428: components["responses"]["PreconditionRequired"];
        };
    };
}
