import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  createSession,
  deleteSession,
  findAdminBySessionToken,
  type AdminView,
} from "@/server/auth";

const COOKIE_NAME = "admin_session";

export async function startAdminSession(adminUserId: number): Promise<void> {
  const { token, expiresAt } = await createSession(adminUserId);
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/admin",
    expires: expiresAt,
  });
}

export async function getCurrentAdmin(): Promise<AdminView | null> {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  return token ? findAdminBySessionToken(token) : null;
}

export async function requireAdmin(): Promise<AdminView> {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

export async function endAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (token) await deleteSession(token);
  cookieStore.delete({ name: COOKIE_NAME, path: "/admin" });
}
