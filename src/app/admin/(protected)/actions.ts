"use server";

import { redirect } from "next/navigation";
import { endAdminSession } from "@/lib/admin-session";

export async function logOut(): Promise<void> {
  await endAdminSession();
  redirect("/admin/login");
}
