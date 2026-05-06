"use client";

import { useTransition } from "react";
import Avatar from "@/components/Avatar";
import { castVoteAction, confirmOutingAction } from "../actions";
import { format } from "date-fns";

type Vote = {
  userId: string;
  name: string;
  emoji: string;
  color: string;
  response: "yes" | "maybe" | "no";
};
type Option = {
  id: string;
  startsAt: string;
  endsAt: string | null;
  isFinal: boolean;
  votes: Vote[];
  myResponse: "yes" | "maybe" | "no" | null;
};

const RESPONSES: { key: "yes" | "maybe" | "no"; label: string; emoji: string; color: string }[] = [
  { key: "yes", label: "Yes", emoji: "✅", color: "var(--success)" },
  { key: "maybe", label: "Maybe", emoji: "🤔", color: "var(--warning)" },
  { key: "no", label: "No", emoji: "🚫", color: "var(--danger)" },
];

export default function PollOptions({
  outingId,
  options,
  status,
  memberCount,
  canManage,
}: {
  outingId: string;
  options: Option[];
  status: string;
  memberCount: number;
  canManage: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const isPolling = status === "polling";
  const isConfirmed = status === "confirmed";

  const yesCounts = options.map(
    (o) => o.votes.filter((v) => v.response === "yes").length
  );
  const maxYes = Math.max(0, ...yesCounts);

  function vote(dateOptionId: string, response: "yes" | "maybe" | "no") {
    const fd = new FormData();
    fd.set("outingId", outingId);
    fd.set("dateOptionId", dateOptionId);
    fd.set("response", response);
    startTransition(async () => {
      await castVoteAction(fd);
    });
  }

  function confirmDate(dateOptionId: string) {
    if (!window.confirm("Lock this date in as the final pick?")) return;
    const fd = new FormData();
    fd.set("outingId", outingId);
    fd.set("dateOptionId", dateOptionId);
    startTransition(async () => {
      await confirmOutingAction(fd);
    });
  }

  return (
    <div className="grid gap-3">
      {options.map((o) => {
        const yes = o.votes.filter((v) => v.response === "yes");
        const maybe = o.votes.filter((v) => v.response === "maybe");
        const no = o.votes.filter((v) => v.response === "no");
        const isTop = isPolling && yes.length > 0 && yes.length === maxYes;
        const startDate = new Date(o.startsAt);
        const end = o.endsAt ? new Date(o.endsAt) : null;
        return (
          <div
            key={o.id}
            className="card p-4"
            style={{
              borderColor: o.isFinal
                ? "color-mix(in oklab, var(--success) 60%, var(--border))"
                : isTop
                ? "color-mix(in oklab, var(--accent) 50%, var(--border))"
                : undefined,
              boxShadow: o.isFinal
                ? "0 0 0 3px color-mix(in oklab, var(--success) 20%, transparent)"
                : undefined,
            }}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-xs uppercase font-bold tracking-wider text-[color:var(--muted)]">
                  {format(startDate, "EEEE")}
                </div>
                <div className="text-lg font-bold">
                  {format(startDate, "MMM d")}
                  {end && ` · ${format(startDate, "h:mm a")} – ${format(end, "h:mm a")}`}
                  {!end && ` · ${format(startDate, "h:mm a")}`}
                </div>
                <div className="text-xs text-[color:var(--muted)] mt-1">
                  {yes.length} yes · {maybe.length} maybe · {no.length} no ·{" "}
                  {memberCount - yes.length - maybe.length - no.length} no
                  reply
                </div>
              </div>
              <div className="flex items-center gap-2">
                {o.isFinal && <span className="badge badge-success">Picked</span>}
                {isTop && !o.isFinal && (
                  <span className="badge badge-accent">Top pick</span>
                )}
              </div>
            </div>

            <div className="mt-3 grid sm:grid-cols-3 gap-2">
              {(["yes", "maybe", "no"] as const).map((key) => {
                const list =
                  key === "yes" ? yes : key === "maybe" ? maybe : no;
                return (
                  <div
                    key={key}
                    className="rounded-lg p-2"
                    style={{
                      background:
                        key === "yes"
                          ? "color-mix(in oklab, var(--success) 10%, transparent)"
                          : key === "maybe"
                          ? "color-mix(in oklab, var(--warning) 10%, transparent)"
                          : "color-mix(in oklab, var(--danger) 8%, transparent)",
                    }}
                  >
                    <div className="text-[0.7rem] font-bold uppercase tracking-wider mb-1"
                      style={{
                        color: key === "yes" ? "var(--success)" : key === "maybe" ? "var(--warning)" : "var(--danger)"
                      }}
                    >
                      {key} ({list.length})
                    </div>
                    <div className="flex flex-wrap gap-1 min-h-[1.6rem]">
                      {list.map((v) => (
                        <Avatar
                          key={v.userId}
                          emoji={v.emoji}
                          color={v.color}
                          size="sm"
                          title={v.name}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {isPolling && (
              <div className="mt-3 flex flex-wrap gap-2 items-center">
                {RESPONSES.map((r) => {
                  const active = o.myResponse === r.key;
                  return (
                    <button
                      key={r.key}
                      disabled={pending}
                      onClick={() => vote(o.id, r.key)}
                      className="btn"
                      style={{
                        background: active ? r.color : "var(--card)",
                        color: active ? "white" : "var(--foreground)",
                        borderColor: active ? r.color : "var(--border)",
                        border: "1px solid",
                      }}
                    >
                      <span>{r.emoji}</span>
                      <span>{r.label}</span>
                    </button>
                  );
                })}
                {canManage && (
                  <button
                    disabled={pending}
                    onClick={() => confirmDate(o.id)}
                    className="btn btn-secondary ml-auto"
                  >
                    Lock this date in
                  </button>
                )}
              </div>
            )}
            {isConfirmed && o.isFinal && (
              <div className="mt-3 text-sm text-[color:var(--muted)]">
                This date is locked in for the group.
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
