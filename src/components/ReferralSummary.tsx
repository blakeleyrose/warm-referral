import type { Preference } from "../data/directory.ts";
import { serviceLines, type MatchResult } from "../lib/match.ts";

type ReferralSummaryProps = {
  chosen: MatchResult;
  services: Preference[];
  onBack: () => void;
  onRecord: () => void;
  recorded: boolean;
};

export function ReferralSummary({ chosen, services, onBack, onRecord, recorded }: ReferralSummaryProps) {
  const override = chosen.failed !== null;
  const help = serviceLines(chosen.organization.kind, services);
  return (
    <section className="rounded-lg border border-stone-900 bg-white p-4" aria-live="polite">
      <h2 className="text-lg font-semibold">Read this aloud before you record it</h2>
      <p className="mt-3">
        Refer them to {chosen.organization.name}. {chosen.organization.phoneNote}
      </p>
      <ul className="mt-3 list-disc pl-5 text-sm">
        {help.map((line) => (
          <li key={line}>{line}</li>
        ))}
        {chosen.passed.map((rule) => (
          <li key={rule.reason}>{rule.reason}</li>
        ))}
      </ul>
      {override && chosen.failed !== null && (
        <p className="mt-3 text-sm">You are overriding this rule: {chosen.failed.reason}.</p>
      )}
      {recorded ? (
        <p className="mt-4 text-sm font-medium">Referral recorded. Nothing was emailed.</p>
      ) : (
        <div className="mt-4 flex gap-2">
          <button type="button" onClick={onBack} className="rounded-md border border-stone-300 px-3 py-2 text-sm">
            Back
          </button>
          <button
            type="button"
            onClick={onRecord}
            className="rounded-md bg-stone-900 px-3 py-2 text-sm text-white"
          >
            Record referral
          </button>
        </div>
      )}
    </section>
  );
}
