import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Sidebar from "@/components/Sidebar";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();
  const memberships = await prisma.membership.findMany({
    where: { userId: user.id },
    include: { group: true },
    orderBy: { group: { name: "asc" } },
  });
  const groups = memberships.map((m) => ({
    id: m.group.id,
    name: m.group.name,
    emoji: m.group.emoji,
    color: m.group.color,
  }));

  return (
    <div className="flex-1 flex">
      <Sidebar
        groups={groups}
        me={{ name: user.name, emoji: user.emoji, color: user.color }}
      />
      <div className="flex-1 min-w-0 max-w-full">{children}</div>
    </div>
  );
}
