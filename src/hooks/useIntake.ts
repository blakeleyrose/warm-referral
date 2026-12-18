import { useMemo, useReducer } from "react";
import {
  type County,
  type Issue,
  type Language,
  type Preference,
} from "../data/directory.ts";
import { splitResults, type Intake, type MatchResult } from "../lib/match.ts";

export type Phase = "editing" | "review" | "recorded";

export type IntakeState = {
  issue: Issue | "";
  county: County | "";
  language: Language | "";
  householdSize: number;
  monthlyIncome: string;
  services: Preference[];
  selectedOrgId: string | null;
  phase: Phase;
};

type Action =
  | { type: "issue"; value: Issue | "" }
  | { type: "county"; value: County | "" }
  | { type: "language"; value: Language | "" }
  | { type: "household"; value: number }
  | { type: "income"; value: string }
  | { type: "service"; value: Preference; checked: boolean }
  | { type: "select"; id: string }
  | { type: "review" }
  | { type: "back" }
  | { type: "record" };

const initialState: IntakeState = {
  issue: "",
  county: "",
  language: "",
  householdSize: 1,
  monthlyIncome: "",
  services: [],
  selectedOrgId: null,
  phase: "editing",
};

function reducer(state: IntakeState, action: Action): IntakeState {
  switch (action.type) {
    case "issue":
      return { ...state, issue: action.value, selectedOrgId: null, phase: "editing" };
    case "county":
      return { ...state, county: action.value, selectedOrgId: null, phase: "editing" };
    case "language":
      return { ...state, language: action.value, selectedOrgId: null, phase: "editing" };
    case "household":
      return { ...state, householdSize: action.value, selectedOrgId: null, phase: "editing" };
    case "income":
      return { ...state, monthlyIncome: action.value, selectedOrgId: null, phase: "editing" };
    case "service":
      return {
        ...state,
        services: nextServices(state.services, action.value, action.checked),
        selectedOrgId: null,
        phase: "editing",
      };
    case "select":
      return { ...state, selectedOrgId: action.id };
    case "review":
      return { ...state, phase: "review" };
    case "back":
      return { ...state, phase: "editing" };
    case "record":
      return { ...state, phase: "recorded" };
    default:
      return state;
  }
}

export function useIntake() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const intake = useMemo(() => toIntake(state), [state]);
  const results = useMemo(() => splitResults(intake), [intake]);
  const chosen = choose(results.matches, results.excluded, state.selectedOrgId);

  return { state, dispatch, results, chosen };
}

function toIntake(state: IntakeState): Intake {
  const amount = state.monthlyIncome.trim();
  const monthlyIncome = amount === "" ? null : Number(amount);
  return {
    issue: state.issue,
    county: state.county,
    language: state.language,
    householdSize: state.householdSize,
    monthlyIncome: monthlyIncome !== null && Number.isFinite(monthlyIncome) ? monthlyIncome : null,
    preference: state.services,
  };
}

export function isIntakeComplete(state: IntakeState): boolean {
  const income = Number(state.monthlyIncome);
  return (
    state.issue !== "" &&
    state.county !== "" &&
    state.language !== "" &&
    state.monthlyIncome.trim() !== "" &&
    Number.isFinite(income)
  );
}

function nextServices(services: Preference[], value: Preference, checked: boolean): Preference[] {
  if (checked) return services.includes(value) ? services : [...services, value];
  return services.filter((service) => service !== value);
}

function choose(
  matches: MatchResult[],
  excluded: MatchResult[],
  selectedOrgId: string | null,
): MatchResult | null {
  if (selectedOrgId !== null) {
    return (
      [...matches, ...excluded].find((result) => result.organization.id === selectedOrgId) ??
      matches[0] ??
      null
    );
  }
  return matches[0] ?? null;
}
