import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Avatar from "@/components/Avatar";
import { format, formatDateLabel, formatTimeRange } from "@/lib/dates";

export default async function DashboardPage() {
  const user = await requireUser();

  const memberships = await prisma.membership.findMany({
    where: { userId: user.id },
    include: {
      group: {
        include: {
          memberships: { include: { user: true } },
          outings: {
            include: { options: { include: { votes: true } } },
            orderBy: { createdAt: "desc" },
          },
        },
      },
    },
  });

  const groups = memberships.map((m) => m.group);

  const allOutings = groups.flatMap((g) =>
    g.outings.map((o) => ({ ...o, group: g }))
  );

  const upcoming = allOutings
    .filter(
      (o) =>
        o.status === "confirmed" &&
        o.finalDate &&
        new Date(o.finalDate) >= new Date(Date.now() - 1000 * 60 * 60 * 12)
    )
    .sort((a, b) => +new Date(a.finalDate!) - +new Date(b.finalDate!))
    .slice(0, 5);

  const polling = allOutings
    .filter((o) => o.status === "polling")
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
    .slice(0, 6);

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Hey, {user.name.split(" ")[0]} 👋
          </h1>
          <p className="text-[color:var(--muted)] mt-1">
            Here&apos;s what&apos;s happening across your friend groups.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/app/groups/new" className="btn btn-primary">
            + New group
          </Link>
          <Link href="/app/join" className="btn btn-secondary">
            Join group
          </Link>
        </div>
      </div>

      {groups.length === 0 ? (
        <div className="card p-8 mt-8 text-center">
          <div className="text-4xl">🎉</div>
          <h2 className="text-xl font-bold mt-3">Start your first group</h2>
          <p className="text-[color:var(--muted)] mt-1">
            Make a group for your inner circle, your soccer team, or your
            roommates — and invite them with a code.
          </p>
          <Link href="/app/groups/new" className="btn btn-primary mt-5">
            Create a group
          </Link>
        </div>
      ) : (
        <>
          <section className="mt-8">
            <SectionHeader
              title="Upcoming"
              subtitle="Plans that are locked in"
              link={{ href: "/app/calendar", label: "View calendar →" }}
            />
            {upcoming.length === 0 ? (
              <EmptyHint text="No confirmed plans yet. Vote on a poll to lock one in." />
            ) : (
              <div className="grid gap-3 mt-3">
                {upcoming.map((o) => (
                  <Link
                    href={`/app/outings/${o.id}`}
                    key={o.id}
                    className="card p-4 flex items-center gap-4 hover:translate-y-[-1px] transition-transform"
                  >
                    <div
                      className="rounded-xl flex flex-col items-center justify-center w-16 h-16"
                      style={{
                        background: `color-mix(in oklab, ${o.group.color} 18%, var(--card))`,
                        color: o.group.color,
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
                        {formatTimeRange(new Date(o.finalDate!), o.finalEndDate ? new Date(o.finalEndDate) : null)}
                        {o.location ? ` · ${o.location}` : ""}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Avatar
                        emoji={o.group.emoji}
                        color={o.group.color}
                        size="sm"
                        title={o.group.name}
                      />
                      <span className="text-sm hidden sm:inline">{o.group.name}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section className="mt-10">
            <SectionHeader
              title="Open polls"
              subtitle="Cast your votes — your friends are waiting"
            />
            {polling.length === 0 ? (
              <EmptyHint text="No active polls. Propose an outing to get one going." />
            ) : (
              <div className="grid sm:grid-cols-2 gap-3 mt-3">
                {polling.map((o) => {
                  const totals = o.options.map((op) => ({
                    yes: op.votes.filter((v) => v.response === "yes").length,
                    maybe: op.votes.filter((v) => v.response === "maybe").length,
                  }));
                  const bestYes = Math.max(0, ...totals.map((t) => t.yes));
                  return (
                    <Link
                      href={`/app/outings/${o.id}`}
                      key={o.id}
                      className="card p-4 hover:translate-y-[-1px] transition-transform"
                    >
                      <div className="flex items-center gap-2">
                        <Avatar
                          emoji={o.group.emoji}
                          color={o.group.color}
                          size="sm"
                        />
                        <span className="text-xs font-semibold text-[color:var(--muted)]">
                          {o.group.name}
                        </span>
                        <span className="badge badge-warning ml-auto">Polling</span>
                      </div>
                      <div className="mt-2 font-semibold">{o.title}</div>
                      <div className="text-xs text-[color:var(--muted)]">
                        {o.options.length} date option
                        {o.options.length === 1 ? "" : "s"} · top {bestYes} yes
                        {bestYes === 1 ? "" : "es"}
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>

          <section className="mt-10">
            <SectionHeader
              title="Your groups"
              subtitle={`${groups.length} group${groups.length === 1 ? "" : "s"}`}
            />
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-3">
              {groups.map((g) => (
                <Link
                  key={g.id}
                  href={`/app/groups/${g.id}`}
                  className="card p-4 hover:translate-y-[-1px] transition-transform"
                >
                  <div className="flex items-center gap-3">
                    <Avatar emoji={g.emoji} color={g.color} size="lg" />
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold truncate">{g.name}</div>
                      <div className="text-xs text-[color:var(--muted)]">
                        {g.memberships.length} member
                        {g.memberships.length === 1 ? "" : "s"} ·{" "}
                        {g.outings.length} outing
                        {g.outings.length === 1 ? "" : "s"}
                      </div>
                    </div>
                  </div>
                  {g.outings[0] && (
                    <div className="mt-3 text-xs text-[color:var(--muted)]">
                      Latest:{" "}
                      <span className="text-[color:var(--foreground)] font-medium">
                        {g.outings[0].title}
                      </span>
                      {g.outings[0].finalDate
                        ? ` · ${formatDateLabel(new Date(g.outings[0].finalDate))}`
                        : ""}
                    </div>
                  )}
                </Link>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

function SectionHeader({
  title,
  subtitle,
  link,
}: {
  title: string;
  subtitle?: string;
  link?: { href: string; label: string };
}) {
  return (
    <div className="flex items-end justify-between">
      <div>
        <h2 className="text-lg font-bold tracking-tight">{title}</h2>
        {subtitle && (
          <p className="text-sm text-[color:var(--muted)]">{subtitle}</p>
        )}
      </div>
      {link && (
        <Link
          href={link.href}
          className="text-sm font-semibold text-[color:var(--accent)]"
        >
          {link.label}
        </Link>
      )}
    </div>
  );
}

function EmptyHint({ text }: { text: string }) {
  return (
    <div className="card p-5 mt-3 text-sm text-[color:var(--muted)]">{text}</div>
  );
}
