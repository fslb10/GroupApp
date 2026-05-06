import GroupCreateForm from "./GroupCreateForm";

export default function NewGroupPage() {
  return (
    <div className="max-w-xl mx-auto px-6 py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">New group</h1>
      <p className="text-[color:var(--muted)] mt-1">
        Give your crew a name. You can invite friends with a code right after.
      </p>
      <GroupCreateForm />
    </div>
  );
}
