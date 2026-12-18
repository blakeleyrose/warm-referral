import {
  COUNTY_LABELS,
  DIRECTORY,
  EXTRA_PERSON_ALLOWANCE,
  ISSUE_LABELS,
  LANGUAGE_LABELS,
  PREFERENCE_LABELS,
  SERVICE_NAMES,
  SERVICE_ORDER,
  type County,
  type Issue,
  type Language,
  type Organization,
  type Preference,
} from "../data/directory.ts";

export type Intake = {
  issue: Issue | "";
  county: County | "";
  language: Language | "";
  householdSize: number;
  monthlyIncome: number | null;
  preference: Preference[];
};

export type CheckedRule = {
  passed: boolean;
  reason: string;
};

export type MatchResult = {
  organization: Organization;
  passed: CheckedRule[];
  failed: CheckedRule | null;
  preferenceFit: boolean;
};

export function monthlyLimit(organization: Organization, householdSize: number): number {
  const size = Math.max(1, householdSize);
  return organization.baseMonthlyLimit + (size - 1) * EXTRA_PERSON_ALLOWANCE;
}

export function evaluate(intake: Intake, organization: Organization): MatchResult {
  const rules = applicableRules(intake, organization);
  const failed = rules.find((rule) => !rule.passed) ?? null;
  return {
    organization,
    passed: rules.filter((rule) => rule.passed),
    failed,
    preferenceFit: intake.preference.length === 0 || intake.preference.includes(organization.kind),
  };
}

export function splitResults(intake: Intake, directory: Organization[] = DIRECTORY) {
  const evaluated = directory.map((organization) => evaluate(intake, organization));
  const matches = evaluated
    .filter((result) => result.failed === null && result.passed.length > 0)
    .sort((left, right) => Number(right.preferenceFit) - Number(left.preferenceFit));
  const excluded = evaluated.filter((result) => result.failed !== null);
  return { matches, excluded };
}

function applicableRules(intake: Intake, organization: Organization): CheckedRule[] {
  const rules: CheckedRule[] = [];
  if (intake.issue !== "") {
    const label = ISSUE_LABELS[intake.issue];
    rules.push(
      organization.issues.includes(intake.issue)
        ? { passed: true, reason: `Helps with ${label.toLowerCase()}` }
        : { passed: false, reason: `Does not take ${label.toLowerCase()} cases` },
    );
  }
  if (intake.county !== "") {
    const place = COUNTY_LABELS[intake.county];
    rules.push(
      organization.counties.includes(intake.county)
        ? { passed: true, reason: `Serves ${place}` }
        : { passed: false, reason: servesOnly(organization) },
    );
  }
  if (intake.language !== "") {
    const language = LANGUAGE_LABELS[intake.language];
    rules.push(
      organization.languages.includes(intake.language)
        ? { passed: true, reason: `Speaks ${language}` }
        : { passed: false, reason: `Does not offer ${language}` },
    );
  }
  if (intake.monthlyIncome !== null) {
    const limit = monthlyLimit(organization, intake.householdSize);
    const money = formatMoney(limit);
    const household = `a household of ${intake.householdSize}`;
    rules.push(
      intake.monthlyIncome <= limit
        ? { passed: true, reason: `Income is within ${money} a month for ${household}` }
        : { passed: false, reason: `Grant stops at ${money} a month for ${household}` },
    );
  }
  return rules;
}

function servesOnly(organization: Organization): string {
  const places = organization.counties.map((county) => COUNTY_LABELS[county]);
  if (places.length === 1) return `Serves ${places[0]} only`;
  return `Serves ${places.slice(0, -1).join(", ")} and ${places.at(-1)}`;
}

export function formatMoney(amount: number): string {
  return `$${amount.toLocaleString("en-US")}`;
}

export function serviceLines(kind: Preference, requested: Preference[]): string[] {
  const choices = SERVICE_ORDER.filter((service) => requested.includes(service));
  if (choices.length === 0) return [`Provides ${SERVICE_NAMES[kind]}.`];
  const lines = choices.map((choice) =>
    choice === kind
      ? `Provides ${SERVICE_NAMES[choice]}.`
      : `Note: ${capitalize(SERVICE_NAMES[kind])} only, does not provide ${SERVICE_NAMES[choice]}.`,
  );
  return lines.sort((left, right) => Number(left.startsWith("Note")) - Number(right.startsWith("Note")));
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function preferenceLabel(kind: Preference): string {
  return PREFERENCE_LABELS[kind];
}
