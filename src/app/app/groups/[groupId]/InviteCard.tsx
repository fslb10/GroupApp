"use client";

import { useState } from "react";

export default function InviteCard({
  inviteCode,
  color,
  isOwner,
}: {
  inviteCode: string;
  color: string;
  isOwner: boolean;
}) {
  const [copied, setCopied] = useState(false);

  return (
    <div
      className="card p-5"
      style={{
        background: `color-mix(in oklab, ${color} 10%, var(--card))`,
        borderColor: `color-mix(in oklab, ${color} 30%, var(--border))`,
      }}
    >
      <div className="font-bold">Invite friends</div>
      <p className="text-xs text-[color:var(--muted)] mt-1">
        Share this code so friends can join the group.
      </p>
      <div
        className="mt-3 font-mono text-2xl font-extrabold tracking-[0.4em] text-center py-3 rounded-lg"
        style={{ background: "var(--card)", color }}
      >
        {inviteCode}
      </div>
      <button
        className="btn btn-secondary w-full mt-3"
        onClick={async () => {
          await navigator.clipboard.writeText(inviteCode);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}
      >
        {copied ? "Copied ✓" : "Copy code"}
      </button>
      {isOwner && (
        <div className="mt-2 text-[0.7rem] text-[color:var(--muted)] text-center">
          You&apos;re the group owner.
        </div>
      )}
    </div>
  );
}
