"use client";

import { useState, useTransition } from "react";
import Avatar from "@/components/Avatar";
import { updateProfileAction } from "./actions";

const PALETTE = [
  "#7c3aed",
  "#ec4899",
  "#f59e0b",
  "#10b981",
  "#0ea5e9",
  "#ef4444",
  "#8b5cf6",
  "#14b8a6",
  "#f43f5e",
];
const EMOJIS = [
  "🙂",
  "🦊",
  "🐼",
  "🐙",
  "🦄",
  "🐝",
  "🦖",
  "🐳",
  "🦩",
  "🐢",
  "🐶",
  "🐱",
  "🦁",
  "🐯",
  "🐸",
  "🦜",
];

export default function ProfileForm({
  initial,
}: {
  initial: {
    name: string;
    email: string;
    bio: string;
    emoji: string;
    color: string;
  };
}) {
  const [emoji, setEmoji] = useState(initial.emoji);
  const [color, setColor] = useState(initial.color);
  const [name, setName] = useState(initial.name);
  const [bio, setBio] = useState(initial.bio);
  const [status, setStatus] = useState<null | "saved" | "error">(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [pending, start] = useTransition();

  return (
    <form
      className="card p-6 mt-6 grid gap-5"
      action={(fd) => {
        setStatus(null);
        setErrorMsg(null);
        fd.set("emoji", emoji);
        fd.set("color", color);
        start(async () => {
          const res = await updateProfileAction(fd);
          if (res && "error" in res && res.error) {
            setErrorMsg(res.error);
            setStatus("error");
          } else {
            setStatus("saved");
            setTimeout(() => setStatus(null), 1500);
          }
        });
      }}
    >
      <div className="flex items-center gap-4">
        <Avatar emoji={emoji} color={color} size="lg" />
        <div>
          <div className="font-bold text-lg">{name || "Your name"}</div>
          <div className="text-xs text-[color:var(--muted)]">{initial.email}</div>
        </div>
      </div>

      <div>
        <label className="label">Name</label>
        <input
          name="name"
          className="input"
          maxLength={60}
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>

      <div>
        <label className="label">Bio</label>
        <textarea
          name="bio"
          className="textarea"
          rows={3}
          maxLength={280}
          placeholder="Pizza enthusiast, owner of two house plants…"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
        />
        <div className="text-[0.7rem] text-[color:var(--muted)] mt-1 text-right">
          {bio.length}/280
        </div>
      </div>

      <div>
        <label className="label">Avatar emoji</label>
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
              className="w-9 h-9 rounded-full"
              style={{
                background: c,
                outline: color === c ? `3px solid var(--card)` : "none",
                boxShadow:
                  color === c
                    ? `0 0 0 2px ${c}`
                    : "0 0 0 1px var(--border) inset",
              }}
              aria-label={`Pick ${c}`}
            />
          ))}
        </div>
      </div>

      {errorMsg && (
        <div className="text-sm" style={{ color: "var(--danger)" }}>
          {errorMsg}
        </div>
      )}
      {status === "saved" && (
        <div className="text-sm" style={{ color: "var(--success)" }}>
          Saved ✓
        </div>
      )}

      <div className="flex gap-3">
        <button className="btn btn-primary" disabled={pending}>
          {pending ? "Saving…" : "Save profile"}
        </button>
      </div>
    </form>
  );
}
