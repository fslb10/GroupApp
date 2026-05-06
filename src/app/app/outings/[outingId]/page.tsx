import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Avatar from "@/components/Avatar";
import { format, formatDateLabel, formatTimeRange } from "@/lib/dates";
import PollOptions from "./PollOptions";
import OutingControls from "./OutingControls";
import ChatThread from "./ChatThread";

export default async function OutingPage({
  params,
}: {
  params: Promise<{ outingId: string }>;
}) {
  const { outingId } = await params;
  const user = await requireUser();

  const outing = await prisma.outing.findUnique({
    where: { id: outingId },
    include: {
      group: {
        include: {
          memberships: { include: { user: true } },
        },
      },
      proposer: true,
      options: {
        include: {
          votes: { include: { user: true } },
        },
        orderBy: { startsAt: "asc" },
      },
      messages: {
        include: { user: true },
        orderBy: { createdAt: "asc" },
        take: 200,
      },
    },
  });
  if (!outing) notFound();
  const myMembership = outing.group.memberships.find((m) => m.userId === user.id);
  if (!myMembership) notFound();

  const memberCount = outing.group.memberships.length;
  const canManage =
    outing.proposerId === user.id || myMembership.role === "owner";

  const myVotes = new Map<string, string>();
  for (const op of outing.options) {
    const v = op.votes.find((vv) => vv.userId === user.id);
    if (v) myVotes.set(op.id, v.response);
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <div className="text-sm text-[color:var(--muted)] mb-3">
        <Link
          href={`/app/groups/${outing.group.id}`}
          className="hover:text-[color:var(--accent)]"
        >
          ← {outing.group.name}
        </Link>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-3xl font-extrabold tracking-tight">
              {outing.title}
            </h1>
            <StatusBadge status={outing.status} />
          </div>
          <div className="text-sm text-[color:var(--muted)] mt-1">
            Proposed by {outing.proposer.name} ·{" "}
            {format(new Date(outing.createdAt), "MMM d")}
            {outing.location ? ` · ${outing.location}` : ""}
          </div>
          {outing.description && (
            <p className="mt-3 max-w-2xl whitespace-pre-wrap">
              {outing.description}
            </p>
          )}
          {outing.status === "confirmed" && outing.finalDate && (
            <div
              className="card p-4 mt-4 inline-flex items-center gap-3"
              style={{
                background: `color-mix(in oklab, var(--success) 12%, var(--card))`,
                borderColor: `color-mix(in oklab, var(--success) 35%, var(--border))`,
              }}
            >
              <div className="text-2xl">📅</div>
              <div>
                <div className="font-bold">
                  {formatDateLabel(new Date(outing.finalDate))}
                </div>
                <div className="text-sm text-[color:var(--muted)]">
                  {formatTimeRange(
                    new Date(outing.finalDate),
                    outing.finalEndDate ? new Date(outing.finalEndDate) : null
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-[1.4fr_1fr] gap-6 mt-8">
        <div className="grid gap-6">
          <section>
            <div className="flex items-end justify-between mb-2">
              <h2 className="text-lg font-bold">Date poll</h2>
              <span className="text-xs text-[color:var(--muted)]">
                {memberCount} member{memberCount === 1 ? "" : "s"} in this group
              </span>
            </div>
            <PollOptions
              outingId={outing.id}
              status={outing.status}
              memberCount={memberCount}
              options={outing.options.map((op) => ({
                id: op.id,
                startsAt: op.startsAt.toISOString(),
                endsAt: op.endsAt ? op.endsAt.toISOString() : null,
                isFinal:
                  outing.status === "confirmed" &&
                  outing.finalDate &&
                  +new Date(outing.finalDate) === +op.startsAt
                    ? true
                    : false,
                votes: op.votes.map((v) => ({
                  userId: v.userId,
                  name: v.user.name,
                  emoji: v.user.emoji,
                  color: v.user.color,
                  response: v.response as "yes" | "maybe" | "no",
                })),
                myResponse: (myVotes.get(op.id) ?? null) as
                  | "yes"
                  | "maybe"
                  | "no"
                  | null,
              }))}
              canManage={canManage}
            />
            {canManage && (
              <OutingControls
                outingId={outing.id}
                status={outing.status}
              />
            )}
          </section>
        </div>

        <aside className="grid gap-4">
          <ChatThread
            outingId={outing.id}
            currentUserId={user.id}
            messages={outing.messages.map((m) => ({
              id: m.id,
              userId: m.userId,
              name: m.user.name,
              emoji: m.user.emoji,
              color: m.user.color,
              content: m.content,
              createdAt: m.createdAt.toISOString(),
            }))}
          />
          <div className="card p-4">
            <div className="font-bold mb-3">In the group</div>
            <ul className="grid gap-2">
              {outing.group.memberships.map((m) => (
                <li key={m.id} className="flex items-center gap-2">
                  <Avatar emoji={m.user.emoji} color={m.user.color} size="sm" />
                  <div className="text-sm flex-1 min-w-0 truncate">
                    {m.user.name}
                    {m.userId === user.id && (
                      <span className="text-[color:var(--muted)]"> (you)</span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === "confirmed") return <span className="badge badge-success">Confirmed</span>;
  if (status === "polling") return <span className="badge badge-warning">Polling</span>;
  if (status === "cancelled") return <span className="badge">Cancelled</span>;
  return <span className="badge">{status}</span>;
}
