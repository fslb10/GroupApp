"use client";

import { useState, useTransition } from "react";
import Link from "next/link";

type Mode = "signin" | "signup";

export default function AuthForm({
  mode,
  action,
}: {
  mode: Mode;
  action: (fd: FormData) => Promise<{ error?: string } | void>;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  return (
    <div className="card w-full max-w-md p-7 animate-fade-in">
      <h1 className="text-2xl font-bold tracking-tight">
        {mode === "signin" ? "Welcome back" : "Create your account"}
      </h1>
      <p className="text-sm text-[color:var(--muted)] mt-1">
        {mode === "signin"
          ? "Sign in to keep planning."
          : "It only takes a few seconds."}
      </p>

      <form
        className="mt-6 grid gap-3"
        action={(fd) => {
          setError(null);
          start(async () => {
            const res = await action(fd);
            if (res && "error" in res && res.error) setError(res.error);
          });
        }}
      >
        {mode === "signup" && (
          <div>
            <label className="label">Your name</label>
            <input
              name="name"
              className="input"
              placeholder="Alex Kim"
              autoComplete="name"
              required
            />
          </div>
        )}
        <div>
          <label className="label">Email</label>
          <input
            type="email"
            name="email"
            className="input"
            placeholder="you@email.com"
            autoComplete="email"
            required
          />
        </div>
        <div>
          <label className="label">Password</label>
          <input
            type="password"
            name="password"
            className="input"
            placeholder={mode === "signup" ? "At least 6 characters" : "••••••••"}
            autoComplete={mode === "signin" ? "current-password" : "new-password"}
            required
            minLength={6}
          />
        </div>
        {error && (
          <div
            className="text-sm rounded-md px-3 py-2"
            style={{
              background: "color-mix(in oklab, var(--danger) 10%, var(--card))",
              color: "var(--danger)",
              border: "1px solid color-mix(in oklab, var(--danger) 30%, transparent)",
            }}
          >
            {error}
          </div>
        )}
        <button className="btn btn-primary mt-1" disabled={pending}>
          {pending
            ? "Working…"
            : mode === "signin"
            ? "Sign in"
            : "Create account"}
        </button>
      </form>

      <div className="text-sm text-[color:var(--muted)] mt-5 text-center">
        {mode === "signin" ? (
          <>
            New here?{" "}
            <Link href="/signup" className="text-[color:var(--accent)] font-semibold">
              Create an account
            </Link>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <Link href="/signin" className="text-[color:var(--accent)] font-semibold">
              Sign in
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
