import type { ReactNode } from "react";
import { IntakeForm } from "./components/IntakeForm.tsx";
import { OrgCard } from "./components/OrgCard.tsx";
import { ReferralSummary } from "./components/ReferralSummary.tsx";
import { isIntakeComplete, useIntake } from "./hooks/useIntake.ts";
import { serviceLines } from "./lib/match.ts";

export default function App() {
  const { state, dispatch, results, chosen } = useIntake();
  const ready = isIntakeComplete(state);
  const canReview = ready && chosen !== null;

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-10">
      <header className="max-w-2xl">
        <h1 className="font-serif text-4xl">Referral desk</h1>
        <p className="mt-2 text-stone-700">
          Match someone to a group using grant rules. You confirm the referral before it is recorded.
          Name, phone, and immigration status are not collected.
        </p>
      </header>
      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
        <IntakeForm
          state={state}
          onIssue={(value) => dispatch({ type: "issue", value })}
          onCounty={(value) => dispatch({ type: "county", value })}
          onLanguage={(value) => dispatch({ type: "language", value })}
          onHousehold={(value) => dispatch({ type: "household", value })}
          onIncome={(value) => dispatch({ type: "income", value })}
          onService={(value, checked) => dispatch({ type: "service", value, checked })}
        />
        <section aria-live="polite" className="space-y-6">
          {!ready && (
            <p className="text-stone-700">
              Answer every required question. Suggested referrals and excluded groups appear after that.
              They may need to call more than one group.
            </p>
          )}
          {ready && results.matches.length === 0 && state.phase === "editing" && (
            <p className="rounded-lg border border-stone-300 bg-white p-4">
              No group fits every rule. Excluded groups are listed below with the rule that stopped them.
              Change an answer, or refer to a near-miss on purpose.
            </p>
          )}
          {ready && results.matches.length > 0 && (
            <ResultGroup
              title="Suggested referrals"
              detail="Kind of help only ranks this list. It does not remove a group."
            >
              {results.matches.map((result) => (
                <OrgCard
                  key={result.organization.id}
                  result={result}
                  emphasized={chosen?.organization.id === result.organization.id && state.phase !== "editing"}
                  serviceLines={serviceLines(result.organization.kind, state.services)}
                  action="Review this referral"
                  onRefer={() => {
                    dispatch({ type: "select", id: result.organization.id });
                    dispatch({ type: "review" });
                  }}
                />
              ))}
            </ResultGroup>
          )}
          {ready && results.excluded.length > 0 && (
            <ResultGroup title="Excluded">
              {results.excluded.map((result) => (
                <OrgCard
                  key={result.organization.id}
                  result={result}
                  emphasized={chosen?.organization.id === result.organization.id}
                  action="Override and refer here"
                  onRefer={() => dispatch({ type: "select", id: result.organization.id })}
                />
              ))}
            </ResultGroup>
          )}
          {state.phase !== "editing" && chosen !== null && (
            <ReferralSummary
              chosen={chosen}
              services={state.services}
              recorded={state.phase === "recorded"}
              onBack={() => dispatch({ type: "back" })}
              onRecord={() => dispatch({ type: "record" })}
            />
          )}
          {canReview && state.phase === "editing" && chosen !== null && !results.matches.includes(chosen) && (
            <button
              type="button"
              onClick={() => dispatch({ type: "review" })}
              className="rounded-md bg-stone-900 px-4 py-2 text-white"
            >
              Review override
            </button>
          )}
        </section>
      </div>
    </main>
  );
}

function ResultGroup({ title, detail, children }: { title: string; detail?: string; children: ReactNode }) {
  return (
    <div className="space-y-3">
      <h2 className="text-sm font-medium tracking-wide text-stone-600 uppercase">{title}</h2>
      {detail !== undefined && <p className="text-sm text-stone-600">{detail}</p>}
      {children}
    </div>
  );
}
