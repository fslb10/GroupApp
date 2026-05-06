import JoinForm from "./JoinForm";

export default function JoinPage() {
  return (
    <div className="max-w-md mx-auto px-6 py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">Join a group</h1>
      <p className="text-[color:var(--muted)] mt-1">
        Got an invite code from a friend? Drop it in.
      </p>
      <JoinForm />
    </div>
  );
}
