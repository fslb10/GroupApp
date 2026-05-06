"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { generateInviteCode, requireUser } from "@/lib/auth";

const GROUP_COLORS = [
  "#7c3aed",
  "#ec4899",
  "#f59e0b",
  "#10b981",
  "#0ea5e9",
  "#ef4444",
  "#8b5cf6",
];

export async function createGroupAction(formData: FormData) {
  const user = await requireUser();
  const name = String(formData.get("name") ?? "").trim();
  const emoji = String(formData.get("emoji") ?? "🎉").trim() || "🎉";
  const color =
    String(formData.get("color") ?? "") ||
    GROUP_COLORS[Math.floor(Math.random() * GROUP_COLORS.length)];

  if (!name) return { error: "Pick a name for your group." };

  let code = generateInviteCode();
  for (let tries = 0; tries < 5; tries++) {
    const exists = await prisma.group.findUnique({ where: { inviteCode: code } });
    if (!exists) break;
    code = generateInviteCode();
  }

  const group = await prisma.group.create({
    data: {
      name,
      emoji,
      color,
      inviteCode: code,
      memberships: {
        create: { userId: user.id, role: "owner" },
      },
    },
  });
  redirect(`/app/groups/${group.id}`);
}

export async function joinGroupAction(formData: FormData) {
  const user = await requireUser();
  const code = String(formData.get("code") ?? "")
    .trim()
    .toUpperCase();
  if (!code) return { error: "Enter a code." };
  const group = await prisma.group.findUnique({ where: { inviteCode: code } });
  if (!group) return { error: "No group matches that code." };
  const existing = await prisma.membership.findUnique({
    where: { userId_groupId: { userId: user.id, groupId: group.id } },
  });
  if (!existing) {
    await prisma.membership.create({
      data: { userId: user.id, groupId: group.id, role: "member" },
    });
  }
  redirect(`/app/groups/${group.id}`);
}

export async function leaveGroupAction(groupId: string) {
  const user = await requireUser();
  await prisma.membership.deleteMany({
    where: { userId: user.id, groupId },
  });
  revalidatePath("/app");
  redirect("/app");
}
