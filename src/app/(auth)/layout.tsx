import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex-1 flex flex-col">
      <header className="max-w-6xl w-full mx-auto px-6 py-6 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="avatar" style={{ background: "#7c3aed", color: "white" }}>
            🎉
          </div>
          <span className="text-lg font-bold tracking-tight">Pally</span>
        </Link>
      </header>
      <main className="flex-1 flex items-start sm:items-center justify-center px-4 pb-16">
        {children}
      </main>
    </div>
  );
}
