import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import OutingProposeForm from "./OutingProposeForm";
import Avatar from "@/components/Avatar";

export default async function NewOutingPage({
  params,
}: {
  params: Promise<{ groupId: string }>;
}) {
  const { groupId } = await params;
  const user = await requireUser();
  const group = await prisma.group.findUnique({
    where: { id: groupId },
    include: { memberships: true },
  });
  if (!group || !group.memberships.some((m) => m.userId === user.id))
    notFound();

  return (
    <div className="max-w-2xl mx-auto px-6 py-10">
      <div className="flex items-center gap-3">
        <Avatar emoji={group.emoji} color={group.color} />
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Propose an outing
          </h1>
          <div className="text-sm text-[color:var(--muted)]">
            in <span className="font-semibold">{group.name}</span>
          </div>
        </div>
      </div>
      <OutingProposeForm groupId={group.id} />
    </div>
  );
}
