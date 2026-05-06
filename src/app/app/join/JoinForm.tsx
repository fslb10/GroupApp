"use client";

import { useState, useTransition } from "react";
import { joinGroupAction } from "../groups/actions";

export default function JoinForm() {
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <form
      className="card p-6 mt-6 grid gap-4"
      action={(fd) => {
        setError(null);
        start(async () => {
          const res = await joinGroupAction(fd);
          if (res && "error" in res && res.error) setError(res.error);
        });
      }}
    >
      <div>
        <label className="label">Invite code</label>
        <input
          name="code"
          className="input uppercase tracking-[0.3em] text-center font-bold text-lg"
          placeholder="ABCD123"
          maxLength={10}
          required
        />
      </div>
      {error && <div className="text-sm" style={{ color: "var(--danger)" }}>{error}</div>}
      <button className="btn btn-primary" disabled={pending}>
        {pending ? "Joining…" : "Join group"}
      </button>
    </form>
  );
}
