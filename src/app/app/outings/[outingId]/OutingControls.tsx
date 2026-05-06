"use client";

import { useTransition } from "react";
import { cancelOutingAction, reopenOutingAction } from "../actions";

export default function OutingControls({
  outingId,
  status,
}: {
  outingId: string;
  status: string;
}) {
  const [pending, start] = useTransition();

  function run(action: (fd: FormData) => Promise<unknown>) {
    const fd = new FormData();
    fd.set("outingId", outingId);
    start(async () => {
      await action(fd);
    });
  }

  return (
    <div className="mt-3 flex gap-2 flex-wrap">
      {status === "polling" && (
        <button
          className="btn btn-ghost"
          disabled={pending}
          onClick={() => {
            if (window.confirm("Cancel this outing?")) run(cancelOutingAction);
          }}
        >
          Cancel outing
        </button>
      )}
      {status === "confirmed" && (
        <button
          className="btn btn-ghost"
          disabled={pending}
          onClick={() => run(reopenOutingAction)}
        >
          Re-open polling
        </button>
      )}
      {status === "cancelled" && (
        <button
          className="btn btn-ghost"
          disabled={pending}
          onClick={() => run(reopenOutingAction)}
        >
          Re-open polling
        </button>
      )}
    </div>
  );
}
