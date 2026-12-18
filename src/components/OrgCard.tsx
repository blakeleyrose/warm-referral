import { preferenceLabel } from "../lib/match.ts";
import type { MatchResult } from "../lib/match.ts";

type OrgCardProps = {
  result: MatchResult;
  emphasized: boolean;
  serviceLines?: string[];
  action: string;
  onRefer: () => void;
};

export function OrgCard({ result, emphasized, serviceLines, action, onRefer }: OrgCardProps) {
  const { organization, passed, failed } = result;
  return (
    <article
      className={`rounded-lg border bg-white p-4 ${emphasized ? "border-stone-900" : "border-stone-200"}`}
    >
      <h3 className="text-lg font-semibold">{organization.name}</h3>
      {serviceLines === undefined && (
        <p className="text-sm text-stone-600">{preferenceLabel(organization.kind)}</p>
      )}
      <ul className="mt-3 space-y-1 text-sm">
        {serviceLines?.map((line) => (
          <li key={line}>{line}</li>
        ))}
        {passed.map((rule) => (
          <li key={rule.reason}>{rule.reason}</li>
        ))}
        {failed !== null && <li>{failed.reason}</li>}
      </ul>
      <button
        type="button"
        onClick={onRefer}
        className="mt-4 rounded-md border border-stone-900 px-3 py-1.5 text-sm hover:bg-stone-900 hover:text-white"
      >
        {action}
      </button>
    </article>
  );
}
