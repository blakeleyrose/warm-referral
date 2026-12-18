import {
  COUNTY_LABELS,
  ISSUE_LABELS,
  LANGUAGE_LABELS,
  SERVICE_ORDER,
  type County,
  type Issue,
  type Language,
  type Preference,
} from "../data/directory.ts";
import type { IntakeState } from "../hooks/useIntake.ts";
import { CheckboxGroup, NumberField, SelectField } from "./Fields.tsx";

type IntakeFormProps = {
  state: IntakeState;
  onIssue: (value: Issue | "") => void;
  onCounty: (value: County | "") => void;
  onLanguage: (value: Language | "") => void;
  onHousehold: (value: number) => void;
  onIncome: (value: string) => void;
  onService: (value: Preference, checked: boolean) => void;
};

const householdOptions = [1, 2, 3, 4, 5, 6, 7, 8].map((size) => ({
  value: String(size),
  label: String(size),
}));

const serviceOptions = SERVICE_ORDER.map((value) => ({
  value,
  label: value === "lawyer" ? "Legal services" : "Community services",
}));

export function IntakeForm({
  state,
  onIssue,
  onCounty,
  onLanguage,
  onHousehold,
  onIncome,
  onService,
}: IntakeFormProps) {
  return (
    <form className="space-y-5" onSubmit={(event) => event.preventDefault()}>
      <SelectField
        id="issue"
        label="Issue"
        value={state.issue}
        onChange={(value) => onIssue(value as Issue | "")}
        options={optionsFrom(ISSUE_LABELS)}
      />
      <SelectField
        id="county"
        label="Borough"
        value={state.county}
        onChange={(value) => onCounty(value as County | "")}
        options={optionsFrom(COUNTY_LABELS)}
      />
      <SelectField
        id="language"
        label="Language"
        value={state.language}
        onChange={(value) => onLanguage(value as Language | "")}
        options={optionsFrom(LANGUAGE_LABELS)}
      />
      <SelectField
        id="household"
        label="Household size"
        includeBlank={false}
        value={String(state.householdSize)}
        onChange={(value) => onHousehold(Number(value || 1))}
        options={householdOptions}
      />
      <NumberField
        id="income"
        label="Monthly household income"
        hint="Some grants stop at a monthly amount. The limit rises by $400 for each extra person."
        value={state.monthlyIncome}
        onChange={onIncome}
      />
      <CheckboxGroup
        legend="What kind of help do they want?"
        note="Ranks the list only"
        hint="Optional. This does not decide who qualifies. Groups that offer a checked kind move to the top. Every group that passes the grant rules stays listed."
        options={serviceOptions}
        selected={state.services}
        onChange={(value, checked) => onService(value as Preference, checked)}
      />
    </form>
  );
}

function optionsFrom(labels: Record<string, string>) {
  return Object.entries(labels).map(([value, label]) => ({ value, label }));
}
