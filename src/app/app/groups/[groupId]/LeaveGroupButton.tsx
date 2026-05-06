"use client";

import { useTransition } from "react";
import { leaveGroupAction } from "../actions";

export default function LeaveGroupButton({ groupId }: { groupId: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      className="btn btn-ghost"
      disabled={pending}
      onClick={() => {
        if (
          !confirm(
            "Leave this group? You'll lose access to its outings and chats."
          )
        )
          return;
        start(async () => {
          await leaveGroupAction(groupId);
        });
      }}
    >
      {pending ? "Leaving…" : "Leave group"}
    </button>
  );
}
