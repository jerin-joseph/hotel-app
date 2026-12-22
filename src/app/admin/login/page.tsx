import { LoginForm } from "./login-form";

export default function AdminLoginPage() {
  return (
    <main className="mx-auto max-w-sm p-8">
      <h1 className="text-2xl font-semibold">Hotel admin</h1>
      <p className="mt-2 text-gray-600">Log in to manage bookings.</p>
      <LoginForm />
    </main>
  );
}
