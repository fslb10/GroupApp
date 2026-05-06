"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";

async function ensureMember(userId: string, groupId: string) {
  const m = await prisma.membership.findUnique({
    where: { userId_groupId: { userId, groupId } },
  });
  if (!m) throw new Error("Not a member of this group");
  return m;
}

async function ensureOutingMember(userId: string, outingId: string) {
  const o = await prisma.outing.findUnique({
    where: { id: outingId },
    select: { groupId: true },
  });
  if (!o) throw new Error("Outing not found");
  await ensureMember(userId, o.groupId);
  return o;
}

export async function createOutingAction(formData: FormData) {
  const user = await requireUser();
  const groupId = String(formData.get("groupId") ?? "");
  await ensureMember(user.id, groupId);

  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  const location = String(formData.get("location") ?? "").trim() || null;

  const dates = formData.getAll("dates").map(String).filter(Boolean);
  const startTimes = formData.getAll("startTimes").map(String);
  const endTimes = formData.getAll("endTimes").map(String);

  if (!title) return { error: "Give your outing a title." };
  if (dates.length === 0)
    return { error: "Add at least one date option for friends to vote on." };

  const options = dates
    .map((d, i) => {
      const startStr = startTimes[i] || "19:00";
      const endStr = endTimes[i] || "";
      const starts = new Date(`${d}T${startStr}:00`);
      const ends = endStr ? new Date(`${d}T${endStr}:00`) : null;
      return { startsAt: starts, endsAt: ends };
    })
    .filter(
      (o) => !isNaN(+o.startsAt) && (!o.endsAt || !isNaN(+o.endsAt))
    );

  if (options.length === 0) return { error: "Date options were invalid." };

  const outing = await prisma.outing.create({
    data: {
      groupId,
      proposerId: user.id,
      title,
      description,
      location,
      status: "polling",
      options: { create: options },
    },
  });

  revalidatePath(`/app/groups/${groupId}`);
  redirect(`/app/outings/${outing.id}`);
}

export async function castVoteAction(formData: FormData) {
  const user = await requireUser();
  const outingId = String(formData.get("outingId") ?? "");
  const dateOptionId = String(formData.get("dateOptionId") ?? "");
  const response = String(formData.get("response") ?? "");
  if (!["yes", "maybe", "no"].includes(response))
    return { error: "Invalid response" };

  await ensureOutingMember(user.id, outingId);

  await prisma.vote.upsert({
    where: { dateOptionId_userId: { dateOptionId, userId: user.id } },
    create: { dateOptionId, userId: user.id, response },
    update: { response },
  });
  revalidatePath(`/app/outings/${outingId}`);
}

export async function confirmOutingAction(formData: FormData) {
  const user = await requireUser();
  const outingId = String(formData.get("outingId") ?? "");
  const dateOptionId = String(formData.get("dateOptionId") ?? "");

  const outing = await prisma.outing.findUnique({
    where: { id: outingId },
    include: { options: true },
  });
  if (!outing) throw new Error("Outing not found");
  await ensureMember(user.id, outing.groupId);
  if (outing.proposerId !== user.id) {
    const membership = await prisma.membership.findUnique({
      where: { userId_groupId: { userId: user.id, groupId: outing.groupId } },
    });
    if (membership?.role !== "owner")
      throw new Error("Only the proposer or group owner can confirm.");
  }

  const opt = outing.options.find((o) => o.id === dateOptionId);
  if (!opt) throw new Error("Pick a valid date option.");

  await prisma.outing.update({
    where: { id: outingId },
    data: {
      status: "confirmed",
      finalDate: opt.startsAt,
      finalEndDate: opt.endsAt,
    },
  });
  revalidatePath(`/app/outings/${outingId}`);
  revalidatePath(`/app/groups/${outing.groupId}`);
}

export async function cancelOutingAction(formData: FormData) {
  const user = await requireUser();
  const outingId = String(formData.get("outingId") ?? "");
  const outing = await prisma.outing.findUnique({
    where: { id: outingId },
    select: { groupId: true, proposerId: true },
  });
  if (!outing) throw new Error("Outing not found");
  if (outing.proposerId !== user.id) {
    const membership = await prisma.membership.findUnique({
      where: { userId_groupId: { userId: user.id, groupId: outing.groupId } },
    });
    if (membership?.role !== "owner") throw new Error("Not allowed.");
  }
  await prisma.outing.update({
    where: { id: outingId },
    data: { status: "cancelled" },
  });
  revalidatePath(`/app/outings/${outingId}`);
  revalidatePath(`/app/groups/${outing.groupId}`);
}

export async function reopenOutingAction(formData: FormData) {
  const user = await requireUser();
  const outingId = String(formData.get("outingId") ?? "");
  const outing = await prisma.outing.findUnique({
    where: { id: outingId },
    select: { groupId: true, proposerId: true },
  });
  if (!outing) throw new Error("Outing not found");
  if (outing.proposerId !== user.id) {
    const membership = await prisma.membership.findUnique({
      where: { userId_groupId: { userId: user.id, groupId: outing.groupId } },
    });
    if (membership?.role !== "owner") throw new Error("Not allowed.");
  }
  await prisma.outing.update({
    where: { id: outingId },
    data: { status: "polling", finalDate: null, finalEndDate: null },
  });
  revalidatePath(`/app/outings/${outingId}`);
  revalidatePath(`/app/groups/${outing.groupId}`);
}

export async function postMessageAction(formData: FormData) {
  const user = await requireUser();
  const outingId = String(formData.get("outingId") ?? "");
  const content = String(formData.get("content") ?? "").trim();
  if (!content) return;
  await ensureOutingMember(user.id, outingId);
  await prisma.message.create({
    data: { outingId, userId: user.id, content: content.slice(0, 2000) },
  });
  revalidatePath(`/app/outings/${outingId}`);
}
