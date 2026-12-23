import { DEV_ROLES, type DevRole } from "./dev-roles";

/** Deterministic pseudo-random numbers (mulberry32) so the same seed always gives the same sample data. */
export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface SamplePerson {
  fullName: string;
  fullNameAm: string;
}

/** Three-part Ethiopian names (given, father's, grandfather's) with their Amharic forms. */
const STAFF_PEOPLE: readonly SamplePerson[] = [
  { fullName: "Meron Hailu Tsegaye", fullNameAm: "ሜሮን ኃይሉ ፀጋዬ" },
  { fullName: "Tigist Alemu Wondimu", fullNameAm: "ትግስት አለሙ ወንድሙ" },
  { fullName: "Abel Girma Kassa", fullNameAm: "አቤል ግርማ ካሳ" },
  { fullName: "Yared Mesfin Bekele", fullNameAm: "ያሬድ መስፍን በቀለ" },
  { fullName: "Hana Tesfaye Gebremedhin", fullNameAm: "ሐና ተስፋዬ ገብረመድኅን" },
  { fullName: "Solomon Desta Abate", fullNameAm: "ሰለሞን ደስታ አባተ" },
  { fullName: "Bethlehem Assefa Worku", fullNameAm: "ቤተልሔም አሰፋ ወርቁ" },
  { fullName: "Kidus Tadesse Mengistu", fullNameAm: "ቅዱስ ታደሰ መንግሥቱ" },
  { fullName: "Selamawit Girma Haile", fullNameAm: "ሰላማዊት ግርማ ኃይሌ" },
  { fullName: "Dawit Bekele Woldemariam", fullNameAm: "ዳዊት በቀለ ወልደማርያም" },
];

export interface Seed {
  tenant: {
    id: string;
    code: string;
    nameEn: string;
    nameAm: string;
    defaultLanguage: "en" | "am";
    displayCalendar: "ETHIOPIAN" | "GREGORIAN";
  };
  branch: { id: string; code: string; nameEn: string; nameAm: string };
  businessDate: string;
  /** Everyone on the sample staff, one person per dev role (so maker and checker are never the same person). */
  staff: (SamplePerson & { id: string })[];
  staffFor(role: DevRole): SamplePerson & { id: string };
}

export function uuidFrom(random: () => number): string {
  const hex = Array.from({ length: 32 }, () => Math.floor(random() * 16).toString(16)).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

export function createSeed(seed = 1, businessDate = "2026-12-22"): Seed {
  const random = seededRandom(seed);
  const tenantId = uuidFrom(random);
  const branchId = uuidFrom(random);
  const offset = Math.floor(random() * STAFF_PEOPLE.length);
  const staffIds = STAFF_PEOPLE.map(() => uuidFrom(random));

  return {
    tenant: {
      id: tenantId,
      code: "ATS",
      nameEn: "Addis Teachers SACCO",
      nameAm: "የአዲስ መምህራን ሳኮ",
      defaultLanguage: "en",
      displayCalendar: "ETHIOPIAN",
    },
    branch: { id: branchId, code: "BOLE", nameEn: "Bole", nameAm: "ቦሌ" },
    businessDate,
    staff: STAFF_PEOPLE.map((person, index) => ({ id: staffIds[index]!, ...person })),
    staffFor(role) {
      const index = (offset + DEV_ROLES.indexOf(role)) % STAFF_PEOPLE.length;
      return { id: staffIds[index]!, ...STAFF_PEOPLE[index]! };
    },
  };
}
