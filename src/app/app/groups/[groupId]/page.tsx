import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Avatar from "@/components/Avatar";
import { format, formatDateLabel } from "@/lib/dates";
import InviteCard from "./InviteCard";
import LeaveGroupButton from "./LeaveGroupButton";

export default async function GroupPage({
  params,
}: {
  params: Promise<{ groupId: string }>;
}) {
  const { groupId } = await params;
  const user = await requireUser();
  const group = await prisma.group.findUnique({
    where: { id: groupId },
    include: {
      memberships: { include: { user: true } },
      outings: {
        include: {
          options: { include: { votes: true } },
          proposer: true,
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });
  if (!group) notFound();
  const myMembership = group.memberships.find((m) => m.userId === user.id);
  if (!myMembership) notFound();

  const upcoming = group.outings.filter(
    (o) =>
      o.status === "confirmed" &&
      o.finalDate &&
      new Date(o.finalDate) >= new Date(Date.now() - 1000 * 60 * 60 * 12)
  );
  const polling = group.outings.filter((o) => o.status === "polling");
  const past = group.outings.filter(
    (o) =>
      o.status === "completed" ||
      o.status === "cancelled" ||
      (o.status === "confirmed" &&
        o.finalDate &&
        new Date(o.finalDate) < new Date(Date.now() - 1000 * 60 * 60 * 12))
  );

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar emoji={group.emoji} color={group.color} size="lg" />
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">{group.name}</h1>
            <div className="text-sm text-[color:var(--muted)]">
              {group.memberships.length} member
              {group.memberships.length === 1 ? "" : "s"} · created{" "}
              {format(new Date(group.createdAt), "MMM d, yyyy")}
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Link
            href={`/app/groups/${group.id}/outings/new`}
            className="btn btn-primary"
          >
            + Propose outing
          </Link>
          <LeaveGroupButton groupId={group.id} />
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mt-8">
        <div className="lg:col-span-2 grid gap-6">
          <Section
            title="Open polls"
            isEmpty={polling.length === 0}
            empty="No polls right now. Propose an outing to start one."
          >
            <div className="grid gap-3">
              {polling.map((o) => {
                  const totals = o.options.map((op) => ({
                    yes: op.votes.filter((v) => v.response === "yes").length,
                  }));
                  const top = Math.max(0, ...totals.map((t) => t.yes));
                  return (
                    <Link
                      key={o.id}
                      href={`/app/outings/${o.id}`}
                      className="card p-4 flex items-center gap-3 hover:translate-y-[-1px] transition-transform"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold truncate">{o.title}</div>
                        <div className="text-xs text-[color:var(--muted)]">
                          {o.options.length} option
                          {o.options.length === 1 ? "" : "s"} · {top} top yes
                          {top === 1 ? "" : "es"} · proposed by {o.proposer.name}
                        </div>
                      </div>
                      <span className="badge badge-warning">Polling</span>
                    </Link>
                );
              })}
            </div>
          </Section>

          <Section
            title="Confirmed"
            isEmpty={upcoming.length === 0}
            empty="No confirmed plans yet — once a poll is finalized, it shows up here."
          >
            <div className="grid gap-3">
              {upcoming.map((o) => (
                  <Link
                    key={o.id}
                    href={`/app/outings/${o.id}`}
                    className="card p-4 flex items-center gap-4 hover:translate-y-[-1px] transition-transform"
                  >
                    <div
                      className="rounded-xl flex flex-col items-center justify-center w-16 h-16"
                      style={{
                        background: `color-mix(in oklab, ${group.color} 18%, var(--card))`,
                        color: group.color,
                      }}
                    >
                      <div className="text-[0.7rem] font-bold uppercase">
                        {format(new Date(o.finalDate!), "MMM")}
                      </div>
                      <div className="text-2xl font-extrabold leading-none">
                        {format(new Date(o.finalDate!), "d")}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold truncate">{o.title}</div>
                      <div className="text-sm text-[color:var(--muted)] truncate">
                        {formatDateLabel(new Date(o.finalDate!))}
                        {o.location ? ` · ${o.location}` : ""}
                      </div>
                    </div>
                    <span className="badge badge-success">Confirmed</span>
                  </Link>
                ))}
            </div>
          </Section>

          {past.length > 0 && (
            <Section title="Past & cancelled">
              <div className="grid gap-2">
                {past.map((o) => (
                  <Link
                    key={o.id}
                    href={`/app/outings/${o.id}`}
                    className="card p-3 flex items-center justify-between hover:translate-y-[-1px] transition-transform"
                  >
                    <div className="min-w-0">
                      <div className="font-medium truncate">{o.title}</div>
                      <div className="text-xs text-[color:var(--muted)]">
                        {o.finalDate
                          ? format(new Date(o.finalDate), "MMM d, yyyy")
                          : format(new Date(o.createdAt), "MMM d, yyyy")}
                      </div>
                    </div>
                    <span
                      className={`badge ${
                        o.status === "cancelled" ? "badge-muted" : "badge-muted"
                      }`}
                    >
                      {o.status}
                    </span>
                  </Link>
                ))}
              </div>
            </Section>
          )}
        </div>

        <aside className="grid gap-4">
          <InviteCard
            inviteCode={group.inviteCode}
            color={group.color}
            isOwner={myMembership.role === "owner"}
          />
          <div className="card p-5">
            <div className="font-bold mb-3">Members</div>
            <ul className="grid gap-2">
              {group.memberships.map((m) => (
                <li key={m.id} className="flex items-center gap-2">
                  <Avatar emoji={m.user.emoji} color={m.user.color} size="sm" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">
                      {m.user.name}
                      {m.userId === user.id && (
                        <span className="text-[color:var(--muted)]"> (you)</span>
                      )}
                    </div>
                  </div>
                  {m.role === "owner" && <span className="badge">Owner</span>}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Section({
  title,
  empty,
  isEmpty,
  children,
}: {
  title: string;
  empty?: string;
  isEmpty?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h2 className="text-lg font-bold tracking-tight mb-2">{title}</h2>
      {isEmpty ? (
        <div className="card p-4 text-sm text-[color:var(--muted)]">{empty}</div>
      ) : (
        children
      )}
    </section>
  );
}
