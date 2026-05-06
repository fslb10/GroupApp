import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

export default async function Home() {
  const user = await getCurrentUser();
  if (user) redirect("/app");

  return (
    <main className="flex-1">
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(60% 50% at 20% 10%, rgba(124,58,237,0.18), transparent 60%), radial-gradient(50% 40% at 90% 20%, rgba(236,72,153,0.18), transparent 60%), radial-gradient(40% 40% at 60% 90%, rgba(56,189,248,0.18), transparent 60%)",
          }}
        />
        <div className="max-w-6xl mx-auto px-6 pt-8 pb-24">
          <header className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div
                className="avatar"
                style={{ background: "#7c3aed", color: "white" }}
              >
                🎉
              </div>
              <span className="text-lg font-bold tracking-tight">Pally</span>
            </div>
            <nav className="flex items-center gap-2">
              <Link href="/signin" className="btn btn-ghost">
                Sign in
              </Link>
              <Link href="/signup" className="btn btn-primary">
                Get started
              </Link>
            </nav>
          </header>

          <div className="mt-20 max-w-3xl">
            <span className="badge badge-accent">A calendar for your people</span>
            <h1 className="mt-5 text-5xl sm:text-6xl font-extrabold leading-[1.05] tracking-tight">
              Plan outings with your friends — without the group-chat chaos.
            </h1>
            <p className="mt-5 text-lg text-[color:var(--muted)] max-w-2xl">
              Pally helps your friend group propose hangouts, find a date that
              actually works for everyone, and keep all the planning in one
              place. Polls, chat, and a shared calendar — done.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/signup" className="btn btn-primary">
                Create your group →
              </Link>
              <Link href="/signin" className="btn btn-secondary">
                I already have an account
              </Link>
            </div>
          </div>

          <div className="mt-20 grid sm:grid-cols-3 gap-4">
            {[
              {
                emoji: "🗓️",
                title: "Multi-date polls",
                body:
                  "Propose a few options and let everyone mark yes / maybe / no. Pally surfaces the winning night.",
              },
              {
                emoji: "💬",
                title: "Built-in chat",
                body:
                  "Each outing has its own thread, so the plan, the place, and the playlist all stay together.",
              },
              {
                emoji: "✨",
                title: "Personal vibes",
                body:
                  "Pick your color, emoji, and bio. Your friends always know who's in.",
              },
            ].map((f) => (
              <div key={f.title} className="card p-5">
                <div className="text-2xl">{f.emoji}</div>
                <h3 className="mt-3 font-semibold">{f.title}</h3>
                <p className="mt-1 text-sm text-[color:var(--muted)]">
                  {f.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
