"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";

export async function updateProfileAction(formData: FormData) {
  const user = await requireUser();
  const name = String(formData.get("name") ?? "").trim();
  const bio = String(formData.get("bio") ?? "").trim();
  const emoji = String(formData.get("emoji") ?? user.emoji);
  const color = String(formData.get("color") ?? user.color);

  if (!name) return { error: "Name can't be empty." };

  await prisma.user.update({
    where: { id: user.id },
    data: {
      name: name.slice(0, 60),
      bio: bio.slice(0, 280) || null,
      emoji: emoji.slice(0, 8) || "🙂",
      color,
    },
  });
  revalidatePath("/app");
  revalidatePath("/app/profile");
  return { ok: true };
}
