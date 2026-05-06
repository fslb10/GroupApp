"use client";

import { useState, useTransition } from "react";
import { createGroupAction } from "../actions";

const PALETTE = [
  "#7c3aed",
  "#ec4899",
  "#f59e0b",
  "#10b981",
  "#0ea5e9",
  "#ef4444",
  "#8b5cf6",
  "#14b8a6",
];
const EMOJIS = ["🎉", "🍕", "🏞️", "🎬", "🎮", "🍻", "🏐", "🎵", "📚", "🌮"];

export default function GroupCreateForm() {
  const [color, setColor] = useState(PALETTE[0]);
  const [emoji, setEmoji] = useState(EMOJIS[0]);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  return (
    <form
      className="card p-6 mt-6 grid gap-5"
      action={(fd) => {
        setError(null);
        fd.set("emoji", emoji);
        fd.set("color", color);
        start(async () => {
          const res = await createGroupAction(fd);
          if (res && "error" in res && res.error) setError(res.error);
        });
      }}
    >
      <div>
        <label className="label">Group name</label>
        <input
          name="name"
          className="input"
          placeholder="e.g. Sunday Cinema Club"
          maxLength={48}
          required
        />
      </div>

      <div>
        <label className="label">Emoji</label>
        <div className="flex flex-wrap gap-2">
          {EMOJIS.map((e) => (
            <button
              type="button"
              key={e}
              onClick={() => setEmoji(e)}
              className="w-10 h-10 rounded-lg text-xl flex items-center justify-center"
              style={{
                background:
                  emoji === e
                    ? "color-mix(in oklab, var(--accent) 16%, var(--card))"
                    : "var(--card)",
                border:
                  emoji === e
                    ? "2px solid var(--accent)"
                    : "1px solid var(--border)",
              }}
            >
              {e}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="label">Color</label>
        <div className="flex flex-wrap gap-2">
          {PALETTE.map((c) => (
            <button
              type="button"
              key={c}
              onClick={() => setColor(c)}
              aria-label={`Pick ${c}`}
              className="w-9 h-9 rounded-full"
              style={{
                background: c,
                outline:
                  color === c ? `3px solid var(--card)` : "none",
                boxShadow:
                  color === c
                    ? `0 0 0 2px ${c}`
                    : "0 0 0 1px var(--border) inset",
              }}
            />
          ))}
        </div>
      </div>

      {error && <div className="text-sm" style={{ color: "var(--danger)" }}>{error}</div>}

      <div className="flex gap-3">
        <button className="btn btn-primary" disabled={pending}>
          {pending ? "Creating…" : "Create group"}
        </button>
      </div>
    </form>
  );
}
