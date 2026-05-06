"use client";

import { useState, useTransition } from "react";
import { createOutingAction } from "@/app/app/outings/actions";
import { format } from "date-fns";

type Slot = { id: number; date: string; start: string; end: string };

const todayStr = () => format(new Date(), "yyyy-MM-dd");

export default function OutingProposeForm({ groupId }: { groupId: string }) {
  const [slots, setSlots] = useState<Slot[]>([
    { id: 1, date: todayStr(), start: "19:00", end: "" },
  ]);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [nextId, setNextId] = useState(2);

  function addSlot() {
    setSlots((s) => [
      ...s,
      { id: nextId, date: todayStr(), start: "19:00", end: "" },
    ]);
    setNextId((n) => n + 1);
  }

  function removeSlot(id: number) {
    setSlots((s) => (s.length === 1 ? s : s.filter((x) => x.id !== id)));
  }

  return (
    <form
      className="card p-6 mt-6 grid gap-5"
      action={(fd) => {
        setError(null);
        for (const s of slots) {
          fd.append("dates", s.date);
          fd.append("startTimes", s.start);
          fd.append("endTimes", s.end);
        }
        start(async () => {
          const res = await createOutingAction(fd);
          if (res && "error" in res && res.error) setError(res.error);
        });
      }}
    >
      <input type="hidden" name="groupId" value={groupId} />

      <div>
        <label className="label">Title</label>
        <input
          name="title"
          className="input"
          placeholder="e.g. Sushi night at Maru"
          maxLength={80}
          required
        />
      </div>

      <div>
        <label className="label">Description (optional)</label>
        <textarea
          name="description"
          rows={3}
          className="textarea"
          placeholder="What's the vibe? Any prep?"
          maxLength={1000}
        />
      </div>

      <div>
        <label className="label">Place / location (optional)</label>
        <input
          name="location"
          className="input"
          placeholder="Maru, 21st st."
          maxLength={120}
        />
      </div>

      <div>
        <label className="label">Date options</label>
        <p className="text-xs text-[color:var(--muted)] mb-2">
          Add a few — friends can vote yes / maybe / no on each one.
        </p>
        <div className="grid gap-2">
          {slots.map((s, i) => (
            <div
              key={s.id}
              className="grid grid-cols-[1fr_auto_auto_auto] gap-2 items-center"
            >
              <input
                type="date"
                className="input"
                value={s.date}
                onChange={(e) =>
                  setSlots((arr) =>
                    arr.map((x) =>
                      x.id === s.id ? { ...x, date: e.target.value } : x
                    )
                  )
                }
                required
              />
              <input
                type="time"
                className="input w-28"
                value={s.start}
                onChange={(e) =>
                  setSlots((arr) =>
                    arr.map((x) =>
                      x.id === s.id ? { ...x, start: e.target.value } : x
                    )
                  )
                }
                required
              />
              <input
                type="time"
                className="input w-28"
                value={s.end}
                placeholder="end"
                onChange={(e) =>
                  setSlots((arr) =>
                    arr.map((x) =>
                      x.id === s.id ? { ...x, end: e.target.value } : x
                    )
                  )
                }
              />
              <button
                type="button"
                onClick={() => removeSlot(s.id)}
                className="btn btn-ghost"
                aria-label="Remove option"
                disabled={slots.length === 1}
              >
                ✕
              </button>
              {i === 0 && <></>}
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={addSlot}
          className="btn btn-secondary mt-2 w-full"
        >
          + Add another option
        </button>
      </div>

      {error && (
        <div className="text-sm" style={{ color: "var(--danger)" }}>{error}</div>
      )}

      <div className="flex gap-3">
        <button className="btn btn-primary" disabled={pending}>
          {pending ? "Posting…" : "Post outing"}
        </button>
      </div>
    </form>
  );
}
