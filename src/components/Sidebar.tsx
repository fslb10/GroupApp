"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import Avatar from "./Avatar";
import { signOutAction } from "@/app/(auth)/actions";

type Group = {
  id: string;
  name: string;
  emoji: string;
  color: string;
};

type Me = {
  name: string;
  emoji: string;
  color: string;
};

export default function Sidebar({
  groups,
  me,
}: {
  groups: Group[];
  me: Me;
}) {
  const path = usePathname();
  const [open, setOpen] = useState(false);

  const links = [
    { href: "/app", label: "Home", icon: "🏠", match: (p: string) => p === "/app" },
    {
      href: "/app/calendar",
      label: "Calendar",
      icon: "🗓️",
      match: (p: string) => p.startsWith("/app/calendar"),
    },
    {
      href: "/app/profile",
      label: "Profile",
      icon: "✨",
      match: (p: string) => p.startsWith("/app/profile"),
    },
  ];

  return (
    <>
      <button
        className="md:hidden fixed top-3 left-3 z-30 btn btn-secondary"
        onClick={() => setOpen((v) => !v)}
        aria-label="Toggle menu"
      >
        ☰
      </button>
      <aside
        className={`fixed md:sticky md:top-0 z-20 md:z-0 inset-y-0 left-0 w-64 shrink-0 px-4 py-5 transition-transform md:transition-none ${
          open ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0`}
        style={{
          background: "var(--card)",
          borderRight: "1px solid var(--border)",
          height: "100vh",
        }}
      >
        <Link href="/app" className="flex items-center gap-2 px-2 mb-6">
          <div className="avatar" style={{ background: "#7c3aed", color: "white" }}>
            🎉
          </div>
          <span className="text-lg font-bold tracking-tight">Pally</span>
        </Link>

        <nav className="grid gap-1">
          {links.map((l) => {
            const active = l.match(path);
            return (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium"
                style={{
                  background: active ? "color-mix(in oklab, var(--accent) 14%, transparent)" : "transparent",
                  color: active ? "var(--accent)" : "var(--foreground)",
                }}
              >
                <span className="text-base">{l.icon}</span>
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-7">
          <div className="px-3 mb-2 flex items-center justify-between">
            <span className="text-[0.7rem] uppercase tracking-wider font-bold text-[color:var(--muted)]">
              Your groups
            </span>
            <Link href="/app/groups/new" className="text-xs font-bold text-[color:var(--accent)]">
              + New
            </Link>
          </div>
          <div className="grid gap-1 max-h-[40vh] overflow-y-auto pr-1 scroll-fade">
            {groups.length === 0 && (
              <div className="px-3 py-2 text-xs text-[color:var(--muted)]">
                No groups yet. Create one to start planning.
              </div>
            )}
            {groups.map((g) => {
              const active = path.startsWith(`/app/groups/${g.id}`);
              return (
                <Link
                  key={g.id}
                  href={`/app/groups/${g.id}`}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-sm"
                  style={{
                    background: active ? "color-mix(in oklab, var(--accent) 14%, transparent)" : "transparent",
                    color: active ? "var(--accent)" : "var(--foreground)",
                  }}
                >
                  <Avatar emoji={g.emoji} color={g.color} size="sm" />
                  <span className="truncate">{g.name}</span>
                </Link>
              );
            })}
          </div>
          <Link
            href="/app/join"
            onClick={() => setOpen(false)}
            className="mt-2 mx-2 btn btn-secondary text-xs w-[calc(100%-1rem)]"
          >
            Join with code
          </Link>
        </div>

        <div className="absolute bottom-4 left-4 right-4">
          <Link
            href="/app/profile"
            className="flex items-center gap-3 px-3 py-2 rounded-lg"
            style={{ background: "color-mix(in oklab, var(--accent) 8%, transparent)" }}
          >
            <Avatar emoji={me.emoji} color={me.color} size="sm" />
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold truncate">{me.name}</div>
              <div className="text-xs text-[color:var(--muted)]">View profile</div>
            </div>
          </Link>
          <form action={signOutAction} className="mt-2">
            <button className="btn btn-ghost text-xs w-full">Sign out</button>
          </form>
        </div>
      </aside>
      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-10 md:hidden"
          style={{ background: "rgba(0,0,0,0.4)" }}
        />
      )}
    </>
  );
}
