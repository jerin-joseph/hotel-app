import { LoginForm } from "./login-form";

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 p-6">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-700">
            Hotel admin
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-gray-900">
            Staff login
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Log in to manage bookings.
          </p>
        </div>
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
