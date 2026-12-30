import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { db } from "./db";

export type UserRole = "admin" | "normal";

export interface SessionUser {
  username: string;
  role: UserRole;
}

const COOKIE_NAME = "randb_session";
const SECRET_KEY = new TextEncoder().encode(
  process.env.SESSION_SECRET || "ap_randb_dept_secret_key_session_2026_secure"
);

export async function createSession(user: SessionUser) {
  const token = await new SignJWT({ username: user.username, role: user.role })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(SECRET_KEY);

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, SECRET_KEY);
    const user = {
      username: payload.username as string,
      role: payload.role as UserRole,
    };

    // If normal user and normal user access is disabled, invalidate / block access
    if (user.role === "normal" && !(await db.isNormalUserEnabled())) {
      return null;
    }

    return user;
  } catch {
    return null;
  }
}

export async function destroySession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function authenticateCredentials(
  username: string,
  password: string
): Promise<SessionUser | null> {
  const adminUser = process.env.ADMIN_USERNAME || "admin";
  const adminPass = process.env.ADMIN_PASSWORD || "adminpass";
  const normalUser = process.env.NORMAL_USERNAME || "user";
  const normalPass = process.env.NORMAL_PASSWORD || "userpass";

  if (username === adminUser && password === adminPass) {
    return { username: adminUser, role: "admin" };
  }

  if (username === normalUser && password === normalPass) {
    // Normal user login requires normal user access to be enabled
    if (!(await db.isNormalUserEnabled())) {
      throw new Error("Normal user access is currently disabled by administrator.");
    }
    return { username: normalUser, role: "normal" };
  }

  return null;
}
