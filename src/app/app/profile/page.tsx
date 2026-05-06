import { requireUser } from "@/lib/auth";
import ProfileForm from "./ProfileForm";

export default async function ProfilePage() {
  const user = await requireUser();
  return (
    <div className="max-w-2xl mx-auto px-6 py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">Your profile</h1>
      <p className="text-[color:var(--muted)] mt-1">
        How your friends see you across Pally.
      </p>
      <ProfileForm
        initial={{
          name: user.name,
          email: user.email,
          bio: user.bio ?? "",
          emoji: user.emoji,
          color: user.color,
        }}
      />
    </div>
  );
}
