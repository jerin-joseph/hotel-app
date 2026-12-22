import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin-session";

export default function AdminHomePage() {
  return (
    <main className="p-8">
      <Suspense fallback={<p className="text-gray-500">Loading…</p>}>
        <AdminHome />
      </Suspense>
    </main>
  );
}

async function AdminHome() {
  const admin = await requireAdmin();
  return <h1 className="text-2xl font-semibold">Welcome, {admin.name}</h1>;
}
