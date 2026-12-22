"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { startAdminSession } from "@/lib/admin-session";
import { verifyCredentials } from "@/server/auth";

const loginSchema = z.object({
  email: z.string().trim().min(1).max(254),
  password: z.string().min(1).max(200),
});

export type LoginState = { error: string | null; email: string };

const INVALID = "Email or password is incorrect.";

export async function logIn(
  _previous: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "");
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: INVALID, email };

  const admin = await verifyCredentials(
    parsed.data.email,
    parsed.data.password,
  );
  if (!admin) return { error: INVALID, email };

  await startAdminSession(admin.id);
  redirect("/admin");
}
