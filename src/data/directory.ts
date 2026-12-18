export type Issue = "wage-theft" | "eviction" | "benefits";
export type County = "kings" | "queens" | "new-york" | "bronx" | "richmond";
export type Language = "english" | "spanish" | "bengali" | "mandarin";
export type Preference = "lawyer" | "community";

export type Organization = {
  id: string;
  name: string;
  kind: Preference;
  issues: Issue[];
  counties: County[];
  languages: Language[];
  baseMonthlyLimit: number;
  phoneNote: string;
};

export const ISSUE_LABELS: Record<Issue, string> = {
  "wage-theft": "Wage theft",
  eviction: "Eviction",
  benefits: "Public benefits",
};

export const COUNTY_LABELS: Record<County, string> = {
  kings: "Brooklyn",
  queens: "Queens",
  "new-york": "Manhattan",
  bronx: "Bronx",
  richmond: "Staten Island",
};

export const LANGUAGE_LABELS: Record<Language, string> = {
  english: "English",
  spanish: "Spanish",
  bengali: "Bengali",
  mandarin: "Mandarin",
};

export const PREFERENCE_LABELS: Record<Preference, string> = {
  lawyer: "A lawyer",
  community: "A community group",
};

export const SERVICE_NAMES: Record<Preference, string> = {
  lawyer: "legal services",
  community: "community services",
};

export const SERVICE_ORDER: Preference[] = ["lawyer", "community"];

export const EXTRA_PERSON_ALLOWANCE = 400;

export const DIRECTORY: Organization[] = [
  {
    id: "brooklyn-wage",
    name: "Brooklyn Wage Clinic",
    kind: "lawyer",
    issues: ["wage-theft"],
    counties: ["kings"],
    languages: ["english", "spanish"],
    baseMonthlyLimit: 3000,
    phoneNote: "Intake line answers weekdays.",
  },
  {
    id: "queens-tenant",
    name: "Queens Tenant Fund",
    kind: "community",
    issues: ["eviction"],
    counties: ["queens"],
    languages: ["english", "spanish", "bengali"],
    baseMonthlyLimit: 3500,
    phoneNote: "Ask for the housing desk.",
  },
  {
    id: "manhattan-benefits",
    name: "Manhattan Benefits Project",
    kind: "community",
    issues: ["benefits"],
    counties: ["new-york"],
    languages: ["english", "spanish"],
    baseMonthlyLimit: 2800,
    phoneNote: "Bring the latest benefits notice.",
  },
  {
    id: "bronx-workers",
    name: "Bronx Worker Center",
    kind: "community",
    issues: ["wage-theft"],
    counties: ["bronx"],
    languages: ["english", "spanish"],
    baseMonthlyLimit: 4000,
    phoneNote: "Walk-in hours are Tuesday and Thursday.",
  },
  {
    id: "staten-legal",
    name: "Staten Island Legal Aid",
    kind: "lawyer",
    issues: ["eviction"],
    counties: ["richmond"],
    languages: ["english"],
    baseMonthlyLimit: 2500,
    phoneNote: "Call before noon for a same-week slot.",
  },
  {
    id: "citywide-legal",
    name: "Citywide Language Line Legal",
    kind: "lawyer",
    issues: ["wage-theft", "eviction"],
    counties: ["kings", "queens", "new-york", "bronx", "richmond"],
    languages: ["english", "spanish", "mandarin"],
    baseMonthlyLimit: 4000,
    phoneNote: "Say the language at the start of the call.",
  },
  {
    id: "brooklyn-family",
    name: "Brooklyn Family Defense",
    kind: "lawyer",
    issues: ["benefits"],
    counties: ["kings"],
    languages: ["english"],
    baseMonthlyLimit: 3200,
    phoneNote: "Benefits cases only, not housing court.",
  },
  {
    id: "queens-benefits",
    name: "Queens Benefits Collaborative",
    kind: "community",
    issues: ["benefits"],
    counties: ["queens"],
    languages: ["english", "bengali"],
    baseMonthlyLimit: 3000,
    phoneNote: "Bengali intake is on Wednesdays.",
  },
];
