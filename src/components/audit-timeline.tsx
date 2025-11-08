"use client";

import { formatDistanceToNow } from "date-fns";

type AuditEntry = {
  id: string;
  action: string;
  diff: unknown;
  createdAt: string | Date;
  actor?: {
    id: string;
    name: string | null;
    email: string | null;
  } | null;
};

export function AuditTimeline({ entries }: { entries: AuditEntry[] }) {
  if (!entries.length) {
    return (
      <div className="rounded-lg border border-dashed border-border px-4 py-6 text-sm text-muted-foreground">
        No audit events yet. Changes you make will appear here.
      </div>
    );
  }

  return (
    <ol className="space-y-4">
      {entries.map((entry) => (
        <li key={entry.id} className="rounded-lg border border-border bg-card/70 p-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="font-medium capitalize text-foreground">
              {entry.action.replace("_", " ")}
            </span>
            <span title={new Date(entry.createdAt).toLocaleString()}>
              {formatDistanceToNow(new Date(entry.createdAt), { addSuffix: true })}
            </span>
          </div>
          <div className="mt-2 text-sm text-muted-foreground">
            {entry.actor?.name ?? entry.actor?.email ?? "System"}
          </div>
          {entry.diff ? (
            <pre className="mt-3 overflow-x-auto rounded bg-muted px-3 py-2 text-xs text-muted-foreground">
              {JSON.stringify(entry.diff, null, 2)}
            </pre>
          ) : null}
        </li>
      ))}
    </ol>
  );
}

