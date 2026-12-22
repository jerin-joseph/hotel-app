import { Suspense } from "react";
import Link from "next/link";
import { getCurrentAdmin } from "@/lib/admin-session";
import { logOut } from "./actions";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="flex items-center justify-between border-b bg-white px-8 py-4">
        <nav className="flex items-center gap-6 text-sm">
          <Link href="/admin" className="font-semibold">
            Hotel admin
          </Link>
          <Link href="/admin">Overview</Link>
          <Link href="/admin/dinners">Dinners</Link>
          <Link href="/admin/reviews">Reviews</Link>
        </nav>
        <Suspense fallback={null}>
          <AdminMenu />
        </Suspense>
      </header>
      {children}
    </div>
  );
}

async function AdminMenu() {
  const admin = await getCurrentAdmin();
  if (!admin) return null;
  return (
    <div className="flex items-center gap-4 text-sm">
      <span>{admin.name}</span>
      <form action={logOut}>
        <button type="submit" className="underline">
          Log out
        </button>
      </form>
    </div>
  );
}
