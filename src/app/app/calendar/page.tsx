import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import CalendarMonth from "./CalendarMonth";

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ m?: string }>;
}) {
  const user = await requireUser();
  const sp = await searchParams;
  const cursor = sp.m ? new Date(sp.m + "-01") : new Date();
  if (isNaN(+cursor)) cursor.setTime(Date.now());

  const memberships = await prisma.membership.findMany({
    where: { userId: user.id },
    select: { groupId: true },
  });
  const groupIds = memberships.map((m) => m.groupId);

  const outings = await prisma.outing.findMany({
    where: {
      groupId: { in: groupIds },
      OR: [
        { status: "confirmed" },
        { status: "polling" },
      ],
    },
    include: {
      group: true,
      options: true,
    },
  });

  type Item = {
    id: string;
    title: string;
    groupName: string;
    color: string;
    emoji: string;
    status: string;
    date: Date;
  };

  const items: Item[] = [];
  for (const o of outings) {
    if (o.status === "confirmed" && o.finalDate) {
      items.push({
        id: o.id,
        title: o.title,
        groupName: o.group.name,
        color: o.group.color,
        emoji: o.group.emoji,
        status: "confirmed",
        date: o.finalDate,
      });
    } else if (o.status === "polling") {
      for (const op of o.options) {
        items.push({
          id: o.id,
          title: o.title,
          groupName: o.group.name,
          color: o.group.color,
          emoji: o.group.emoji,
          status: "polling",
          date: op.startsAt,
        });
      }
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Calendar</h1>
        <p className="text-[color:var(--muted)] mt-1">
          All outings across your groups in one view.
        </p>
      </div>
      <CalendarMonth
        cursorYM={cursor.toISOString().slice(0, 7)}
        items={items.map((it) => ({
          id: it.id,
          title: it.title,
          groupName: it.groupName,
          color: it.color,
          emoji: it.emoji,
          status: it.status,
          date: it.date.toISOString(),
        }))}
      />
    </div>
  );
}
