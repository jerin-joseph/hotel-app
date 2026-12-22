import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import {
  generateSessionToken,
  hashSessionToken,
  sessionExpiry,
} from "./session-tokens";

export type AdminView = { id: number; name: string; email: string };

// A real bcrypt hash of a throwaway password. Checking an unknown email against it
// takes as long as checking a real one, so response times don't reveal which emails exist.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 12);

export async function verifyCredentials(
  email: string,
  password: string,
): Promise<AdminView | null> {
  const admin = await prisma.adminUser.findUnique({
    where: { email: email.trim().toLowerCase() },
  });
  const passwordMatches = await bcrypt.compare(
    password,
    admin?.passwordHash ?? DUMMY_HASH,
  );
  if (!admin || !passwordMatches) return null;
  return { id: admin.id, name: admin.name, email: admin.email };
}

export async function createSession(
  adminUserId: number,
): Promise<{ token: string; expiresAt: Date }> {
  const token = generateSessionToken();
  const expiresAt = sessionExpiry();
  await prisma.session.create({
    data: { tokenHash: hashSessionToken(token), adminUserId, expiresAt },
  });
  return { token, expiresAt };
}

export async function findAdminBySessionToken(
  token: string,
): Promise<AdminView | null> {
  const tokenHash = hashSessionToken(token);
  const session = await prisma.session.findUnique({
    where: { tokenHash },
    include: { adminUser: true },
  });
  if (!session) return null;
  if (session.expiresAt <= new Date()) {
    await prisma.session.deleteMany({ where: { tokenHash } });
    return null;
  }
  const { id, name, email } = session.adminUser;
  return { id, name, email };
}

export async function deleteSession(token: string): Promise<void> {
  await prisma.session.deleteMany({
    where: { tokenHash: hashSessionToken(token) },
  });
}
