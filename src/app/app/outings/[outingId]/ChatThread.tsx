"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Avatar from "@/components/Avatar";
import { postMessageAction } from "../actions";
import { formatChatTime } from "@/lib/dates";

type Message = {
  id: string;
  userId: string;
  name: string;
  emoji: string;
  color: string;
  content: string;
  createdAt: string;
};

export default function ChatThread({
  outingId,
  currentUserId,
  messages,
}: {
  outingId: string;
  currentUserId: string;
  messages: Message[];
}) {
  const [pending, start] = useTransition();
  const [draft, setDraft] = useState("");
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scroller.current) {
      scroller.current.scrollTop = scroller.current.scrollHeight;
    }
  }, [messages.length]);

  function send() {
    const text = draft.trim();
    if (!text || pending) return;
    const fd = new FormData();
    fd.set("outingId", outingId);
    fd.set("content", text);
    setDraft("");
    start(async () => {
      await postMessageAction(fd);
    });
  }

  return (
    <div className="card flex flex-col" style={{ height: "min(60vh, 520px)" }}>
      <div className="px-4 py-3 border-b" style={{ borderColor: "var(--border)" }}>
        <div className="font-bold">Chat</div>
        <div className="text-xs text-[color:var(--muted)]">
          Visible to everyone in this group
        </div>
      </div>
      <div ref={scroller} className="flex-1 overflow-y-auto p-3 grid gap-2">
        {messages.length === 0 && (
          <div className="text-sm text-[color:var(--muted)] text-center my-auto">
            No messages yet. Start the convo about the plan, place, or who&apos;s
            driving.
          </div>
        )}
        {messages.map((m, i) => {
          const prev = messages[i - 1];
          const showHeader =
            !prev ||
            prev.userId !== m.userId ||
            +new Date(m.createdAt) - +new Date(prev.createdAt) > 5 * 60 * 1000;
          const mine = m.userId === currentUserId;
          return (
            <div
              key={m.id}
              className={`flex gap-2 ${mine ? "flex-row-reverse" : ""}`}
            >
              <div className="w-8 shrink-0 flex justify-center">
                {showHeader ? (
                  <Avatar
                    emoji={m.emoji}
                    color={m.color}
                    size="sm"
                    title={m.name}
                  />
                ) : (
                  <div className="w-6 h-6" />
                )}
              </div>
              <div className={`max-w-[80%] ${mine ? "items-end" : ""} flex flex-col`}>
                {showHeader && (
                  <div
                    className={`text-[0.7rem] mb-0.5 text-[color:var(--muted)] ${
                      mine ? "text-right" : ""
                    }`}
                  >
                    <span className="font-semibold text-[color:var(--foreground)]">
                      {mine ? "You" : m.name}
                    </span>{" "}
                    · {formatChatTime(new Date(m.createdAt))}
                  </div>
                )}
                <div
                  className="rounded-2xl px-3 py-2 text-sm whitespace-pre-wrap break-words"
                  style={{
                    background: mine
                      ? "color-mix(in oklab, var(--accent) 22%, var(--card))"
                      : "color-mix(in oklab, var(--card) 92%, var(--foreground) 8%)",
                    color: mine ? "var(--accent)" : "var(--foreground)",
                  }}
                >
                  {m.content}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="p-3 border-t" style={{ borderColor: "var(--border)" }}>
        <div className="flex gap-2 items-end">
          <textarea
            className="textarea"
            rows={2}
            placeholder="Write a message…"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
          />
          <button
            className="btn btn-primary"
            disabled={pending || !draft.trim()}
            onClick={send}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
