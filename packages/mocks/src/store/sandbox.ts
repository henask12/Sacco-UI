import { toGregorian } from "@sacco/lib/calendar";
import { seededRandom, uuidFrom, type Seed } from "../seed";
import { diffFields, submitChange, type Actor } from "./change-requests";
import {
  MockProblem,
  type Bilingual,
  type BranchInput,
  type ChangeEntityType,
  type HolidayInput,
  type PersonRef,
  type ReferenceItemInput,
  type ReferenceListCode,
  type Stored,
  type StoredAudit,
  type StoredChangeRequest,
  type TenantProfile,
  type TenantSettingsInput,
} from "./types";

export type Lang = "en" | "am";
export interface Place {
  id: string;
  parentId: string | null;
  en: string;
  am: string;
}

export interface Sandbox {
  newId(): string;
  people: PersonRef[];
  profile: TenantProfile;
  settings: Stored<TenantSettingsInput>;
  regions: Place[];
  zones: Place[];
  woredas: Place[];
  branches: Map<string, Stored<BranchInput>>;
  referenceItems: Map<string, Stored<ReferenceItemInput & { list: ReferenceListCode }>>;
  holidays: Map<string, Stored<HolidayInput>>;
  changeRequests: StoredChangeRequest[];
  audit: StoredAudit[];
  /** Responses already given per Idempotency-Key (docs/13 §8). */
  idempotency: Map<string, { status: number; body: unknown }>;
  labelOf(field: string, value: string, lang?: Lang): string | null;
}

const MAX_SANDBOXES = 100;
const sandboxes = new Map<string, Sandbox>();

/**
 * One in-memory copy of the sample data per browser (sandbox cookie), so a role switch keeps the same
 * data and parallel tests never see each other's changes. Least recently used copies are dropped.
 */
export function getSandbox(key: string | null, seed: Seed): Sandbox {
  const k = key || "default";
  const found = sandboxes.get(k);
  if (found) {
    sandboxes.delete(k);
    sandboxes.set(k, found);
    return found;
  }
  const created = createSandbox(seed);
  sandboxes.set(k, created);
  if (sandboxes.size > MAX_SANDBOXES) sandboxes.delete(sandboxes.keys().next().value!);
  return created;
}

const DEFAULT_SETTINGS: TenantSettingsInput = {
  displayCalendar: "ETHIOPIAN",
  fiscalYearStart: "11-01",
  scheduleCalendar: "ETHIOPIAN",
  roundingMode: "HALF_UP",
  dayCountBasis: "ACTUAL_365",
  workingDays: ["MON", "TUE", "WED", "THU", "FRI", "SAT"],
  holidayShiftRule: "NEXT_WORKING_DAY",
  accountingBasis: "ACCRUAL",
  defaultLanguage: "am",
  withholdingTaxOnInterest: null,
  withholdingTaxOnDividend: null,
  statutoryReserveRate: "0.300000",
  loanableFundsCapRate: "0.800000",
};

/** docs/02 §4 examples; lists the doc gives no examples for carry plain sample entries. */
const REFERENCE_SEED: Record<ReferenceListCode, [string, string, string, Partial<ReferenceItemInput>?][]> = {
  MEMBER_CATEGORY: [["INDIVIDUAL", "Individual", "ግለሰብ"], ["EMPLOYEE", "Employee", "ሠራተኛ"], ["YOUTH", "Youth", "ወጣት"], ["WOMEN", "Women", "ሴቶች"], ["GROUP", "Group", "ቡድን"], ["INSTITUTION", "Institution", "ተቋም"]],
  KYC_DOCUMENT_TYPE: [
    ["FAYDA", "Fayda national ID", "ፋይዳ ብሔራዊ መታወቂያ", { isMandatory: true, hasExpiry: false }],
    ["KEBELE_ID", "Kebele ID", "የቀበሌ መታወቂያ", { isMandatory: false, hasExpiry: true }],
    ["PASSPORT", "Passport", "ፓስፖርት", { isMandatory: false, hasExpiry: true }],
    ["DRIVING_LICENCE", "Driving licence", "መንጃ ፈቃድ", { isMandatory: false, hasExpiry: true }],
    ["EMPLOYER_LETTER", "Employer letter", "የአሠሪ ደብዳቤ", { isMandatory: false, hasExpiry: false }],
    ["PHOTO", "Photo", "ፎቶግራፍ", { isMandatory: true, hasExpiry: false }],
  ],
  RELATIONSHIP_TYPE: [["SPOUSE", "Spouse", "የትዳር ጓደኛ"], ["CHILD", "Child", "ልጅ"], ["PARENT", "Parent", "ወላጅ"], ["SIBLING", "Sibling", "ወንድም ወይም እህት"], ["OTHER", "Other", "ሌላ"]],
  OCCUPATION: [["TEACHER", "Teacher", "መምህር"], ["CIVIL_SERVANT", "Civil servant", "የመንግሥት ሠራተኛ"], ["MERCHANT", "Merchant", "ነጋዴ"], ["FARMER", "Farmer", "አርሶ አደር"], ["OTHER", "Other", "ሌላ"]],
  LOAN_PURPOSE: [["BUSINESS", "Business", "ንግድ"], ["EDUCATION", "Education", "ትምህርት"], ["HEALTH", "Health", "ጤና"], ["HOUSING", "Housing", "ቤት"], ["VEHICLE", "Vehicle", "ተሽከርካሪ"], ["EMERGENCY", "Emergency", "አስቸኳይ ጉዳይ"], ["AGRICULTURE", "Agriculture", "ግብርና"], ["CONSUMPTION", "Consumption", "ፍጆታ"]],
  COLLATERAL_TYPE: [["TITLE_DEED", "Title deed", "የይዞታ ማረጋገጫ ካርታ"], ["VEHICLE_LIBRE", "Vehicle libre", "የተሽከርካሪ ሊብሬ"], ["FIXED_DEPOSIT", "Fixed deposit", "የጊዜ ገደብ ተቀማጭ"], ["SALARY_ASSIGNMENT", "Salary assignment", "የደመወዝ ውክልና"], ["MACHINERY", "Machinery", "ማሽነሪ"], ["OTHER", "Other", "ሌላ"]],
  EXIT_REASON: [["VOLUNTARY", "Voluntary withdrawal", "በፈቃድ መልቀቅ"], ["DEATH", "Death", "ሞት"], ["TRANSFER", "Transfer to another SACCO", "ወደ ሌላ ሳኮ መዛወር"]],
  REJECTION_REASON: [["INCOMPLETE_DOCUMENTS", "Incomplete documents", "ያልተሟላ ሰነድ"], ["NOT_ELIGIBLE", "Not eligible", "ብቁ አይደለም"]],
  REVERSAL_REASON: [["WRONG_AMOUNT", "Wrong amount", "የተሳሳተ መጠን"], ["WRONG_ACCOUNT", "Wrong account", "የተሳሳተ ሂሳብ"], ["DUPLICATE", "Duplicate entry", "ድግግሞሽ"]],
  HOLD_REASON: [["COURT_ORDER", "Court order", "የፍርድ ቤት ትዕዛዝ"], ["GUARANTEE", "Loan guarantee", "የብድር ዋስትና"], ["DISPUTE", "Dispute", "ክርክር"]],
};

function stored<T>(id: string, data: T, status: Stored<T>["status"] = "ACTIVE", codeInUse = false): Stored<T> {
  return { id, data, status, version: 1, pendingChangeId: null, codeInUse };
}

function createSandbox(seed: Seed): Sandbox {
  const random = seededRandom(9001);
  const newIdSeeded = () => uuidFrom(random);
  const people: PersonRef[] = seed.staff.map((p) => ({ id: p.id, name: p.fullName }));

  const place = (parentId: string | null, en: string, am: string): Place => ({ id: newIdSeeded(), parentId, en, am });
  const addis = place(null, "Addis Ababa", "አዲስ አበባ");
  const oromia = place(null, "Oromia", "ኦሮሚያ");
  const bole = place(addis.id, "Bole", "ቦሌ");
  const arada = place(addis.id, "Arada", "አራዳ");
  const addisKetema = place(addis.id, "Addis Ketema", "አዲስ ከተማ");
  const eastShewa = place(oromia.id, "East Shewa", "ምሥራቅ ሸዋ");
  const westShewa = place(oromia.id, "West Shewa", "ምዕራብ ሸዋ");
  const woreda03 = place(bole.id, "Woreda 03", "ወረዳ 03");
  const woreda05 = place(bole.id, "Woreda 05", "ወረዳ 05");
  const woreda01 = place(arada.id, "Woreda 01", "ወረዳ 01");
  const adaa = place(eastShewa.id, "Ada'a", "አዳአ");
  const lume = place(eastShewa.id, "Lume", "ሉሜ");

  const manager = seed.staffFor("MANAGER");
  const sb: Sandbox = {
    newId: () => crypto.randomUUID(),
    people,
    profile: {
      nameEn: seed.tenant.nameEn,
      nameAm: seed.tenant.nameAm,
      legalName: "Addis Ababa Teachers Savings and Credit Cooperative Society",
      registrationNumber: "AA/SCC/0457/2011",
      registeringAuthority: "REGIONAL",
      region: "Addis Ababa",
      address: "Bole sub-city, Woreda 03, Addis Ababa",
      contactPhone: "0116612240",
      contactEmail: null,
      status: "ACTIVE",
    },
    settings: stored(seed.tenant.id, { ...DEFAULT_SETTINGS, workingDays: [...DEFAULT_SETTINGS.workingDays] }),
    regions: [addis, oromia],
    zones: [bole, arada, addisKetema, eastShewa, westShewa],
    woredas: [woreda03, woreda05, woreda01, adaa, lume],
    branches: new Map(),
    referenceItems: new Map(),
    holidays: new Map(),
    changeRequests: [],
    audit: [],
    idempotency: new Map(),
    labelOf(field, value, lang = "en") {
      if (field === "managerId") return people.find((p) => p.id === value)?.name ?? null;
      const places = field === "regionId" ? sb.regions : field === "zoneId" ? sb.zones : field === "woredaId" ? sb.woredas : [];
      const found = places.find((p) => p.id === value);
      return found ? found[lang] : null;
    },
  };

  const branch = (id: string, data: BranchInput, status: Stored<BranchInput>["status"], codeInUse: boolean) => sb.branches.set(id, stored(id, data, status, codeInUse));
  branch(seed.branch.id, { code: "BOLE", nameEn: "Bole", nameAm: "ቦሌ", regionId: addis.id, zoneId: bole.id, woredaId: woreda03.id, kebele: "05", phone: "0116612240", managerId: manager.id }, "ACTIVE", true);
  branch(newIdSeeded(), { code: "MERKATO", nameEn: "Merkato", nameAm: "መርካቶ", regionId: addis.id, zoneId: addisKetema.id, woredaId: null, kebele: null, phone: "0112751030", managerId: seed.staffFor("ACCOUNTANT").id }, "ACTIVE", true);
  branch(newIdSeeded(), { code: "PIASSA", nameEn: "Piassa", nameAm: "ፒያሳ", regionId: addis.id, zoneId: arada.id, woredaId: woreda01.id, kebele: null, phone: null, managerId: null }, "INACTIVE", false);

  for (const [list, items] of Object.entries(REFERENCE_SEED) as [ReferenceListCode, (typeof REFERENCE_SEED)[ReferenceListCode]][])
    items.forEach(([code, nameEn, nameAm, extra], index) => {
      const id = newIdSeeded();
      const kyc = list === "KYC_DOCUMENT_TYPE" ? { isMandatory: false, hasExpiry: false } : {};
      const collateral = list === "COLLATERAL_TYPE" ? { defaultHaircutRate: null } : {};
      sb.referenceItems.set(id, stored(id, { list, code, nameEn, nameAm, sortOrder: index + 1, ...kyc, ...collateral, ...extra }, "ACTIVE", true));
    });

  const et = (month: number, day: number) => toGregorian({ year: 2019, month, day });
  const holidays: HolidayInput[] = [
    { date: et(1, 1), nameEn: "Enkutatash", nameAm: "እንቁጣጣሽ", recurrence: "YEARLY_ETHIOPIAN" },
    { date: et(1, 17), nameEn: "Meskel", nameAm: "መስቀል", recurrence: "YEARLY_ETHIOPIAN" },
    { date: "2027-01-07", nameEn: "Genna", nameAm: "ገና", recurrence: "YEARLY_GREGORIAN" },
    { date: et(5, 11), nameEn: "Timket", nameAm: "ጥምቀት", recurrence: "YEARLY_ETHIOPIAN" },
    { date: et(6, 23), nameEn: "Victory of Adwa", nameAm: "የዓድዋ ድል", recurrence: "YEARLY_ETHIOPIAN" },
    { date: "2027-03-10", nameEn: "Eid al-Fitr (sample date)", nameAm: "ዒድ አል ፈጥር", recurrence: "NONE" },
    { date: "2027-04-30", nameEn: "Ethiopian Good Friday", nameAm: "ስቅለት", recurrence: "NONE" },
    { date: "2027-05-01", nameEn: "International Labour Day", nameAm: "የዓለም የሠራተኞች ቀን", recurrence: "YEARLY_GREGORIAN" },
    { date: "2027-05-02", nameEn: "Ethiopian Easter", nameAm: "ፋሲካ", recurrence: "NONE" },
    { date: et(8, 27), nameEn: "Patriots' Victory Day", nameAm: "የአርበኞች ድል ቀን", recurrence: "YEARLY_ETHIOPIAN" },
    { date: et(9, 20), nameEn: "Downfall of the Derg", nameAm: "ደርግ የወደቀበት ቀን", recurrence: "YEARLY_ETHIOPIAN" },
  ];
  for (const h of holidays) {
    const id = newIdSeeded();
    sb.holidays.set(id, stored(id, h));
  }

  // Three requests waiting for the manager, made by the tenant admin (plan Task 4).
  const admin: Actor = { person: { id: seed.staffFor("TENANT_ADMIN").id, name: seed.staffFor("TENANT_ADMIN").fullName }, permissions: [], ip: "10.20.4.31" };
  proposeCreate(sb, "BRANCH", sb.branches, { code: "GERJI", nameEn: "Gerji", nameAm: "ገርጂ", regionId: addis.id, zoneId: bole.id, woredaId: woreda05.id, kebele: null, phone: null, managerId: manager.id }, { en: "Gerji", am: "ገርጂ" }, admin, "2026-12-21T07:42:00Z");
  const letter = [...sb.referenceItems.values()].find((r) => r.data.code === "EMPLOYER_LETTER")!;
  proposeUpdate(sb, "REFERENCE_ITEM", sb.referenceItems, letter.id, { ...letter.data, isMandatory: true }, { en: "Employer letter", am: "የአሠሪ ደብዳቤ" }, admin, "2026-12-21T08:05:00Z");
  proposeCreate(sb, "HOLIDAY", sb.holidays, { date: "2027-05-17", nameEn: "Eid al-Adha (sample date)", nameAm: "ዒድ አል አድሐ", recurrence: "NONE" }, { en: "Eid al-Adha (sample date)", am: "ዒድ አል አድሐ" }, admin, "2026-12-22T06:30:00Z");
  return sb;
}

// ---------- proposals shared by the handlers and the seed ----------

type Collection<T> = Map<string, Stored<T>>;
const asRecord = (v: unknown) => v as Record<string, unknown>;

export function getOr404<T>(collection: Collection<T>, id: string): Stored<T> {
  const found = collection.get(id);
  if (!found) throw new MockProblem(404, "NOT_FOUND", "No such record");
  return found;
}

function assertNoPending(record: Stored<unknown>) {
  if (record.pendingChangeId) throw new MockProblem(409, "MD_CHANGE_PENDING", "A change is already waiting for approval");
}

export function proposeCreate<T>(sb: Sandbox, entityType: ChangeEntityType, collection: Collection<T>, data: T, label: Bilingual, actor: Actor, at?: string) {
  const id = sb.newId();
  collection.set(id, stored(id, data, "PENDING_APPROVAL"));
  const ref = submitChange(sb, {
    entityType, entityId: id, entityLabel: label, action: "CREATE", actor, at,
    changes: diffFields(entityType, null, asRecord(data), (f, v) => sb.labelOf(f, v)),
    apply: () => {
      const r = collection.get(id)!;
      Object.assign(r, { status: "ACTIVE", pendingChangeId: null, version: r.version + 1 });
    },
    discard: () => collection.delete(id),
  });
  collection.get(id)!.pendingChangeId = ref.changeRequestId;
  return ref;
}

export function proposeUpdate<T>(sb: Sandbox, entityType: ChangeEntityType, collection: Collection<T>, id: string, next: T, label: Bilingual, actor: Actor, at?: string) {
  const record = getOr404(collection, id);
  assertNoPending(record);
  const changes = diffFields(entityType, asRecord(record.data), asRecord(next), (f, v) => sb.labelOf(f, v));
  if (changes.length === 0) throw new MockProblem(422, "MD_NO_CHANGES", "Nothing has changed");
  const ref = submitChange(sb, {
    entityType, entityId: id, entityLabel: label, action: "UPDATE", actor, at, changes,
    apply: () => Object.assign(record, { data: next, pendingChangeId: null, version: record.version + 1 }),
    discard: () => Object.assign(record, { pendingChangeId: null, version: record.version + 1 }),
  });
  record.pendingChangeId = ref.changeRequestId;
  return ref;
}

export function proposeStatus<T>(sb: Sandbox, entityType: ChangeEntityType, collection: Collection<T>, id: string, to: "ACTIVE" | "INACTIVE", label: Bilingual, actor: Actor) {
  const record = getOr404(collection, id);
  assertNoPending(record);
  const ref = submitChange(sb, {
    entityType, entityId: id, entityLabel: label, action: to === "ACTIVE" ? "ACTIVATE" : "DEACTIVATE", actor,
    changes: [{ field: "status", type: "CODE", before: record.status, after: to }],
    apply: () => Object.assign(record, { status: to, pendingChangeId: null, version: record.version + 1 }),
    discard: () => Object.assign(record, { pendingChangeId: null, version: record.version + 1 }),
  });
  record.pendingChangeId = ref.changeRequestId;
  return ref;
}

export function proposeDelete<T>(sb: Sandbox, entityType: ChangeEntityType, collection: Collection<T>, id: string, label: Bilingual, actor: Actor) {
  const record = getOr404(collection, id);
  assertNoPending(record);
  const ref = submitChange(sb, {
    entityType, entityId: id, entityLabel: label, action: "DELETE", actor,
    changes: diffFields(entityType, asRecord(record.data), null, (f, v) => sb.labelOf(f, v)),
    apply: () => collection.delete(id),
    discard: () => Object.assign(record, { pendingChangeId: null, version: record.version + 1 }),
  });
  record.pendingChangeId = ref.changeRequestId;
  return ref;
}
