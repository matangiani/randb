import { NextResponse } from "next/server";
import { authenticateCredentials, createSession } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const { username, password } = await req.json();
    if (!username || !password) {
      return NextResponse.json({ error: "Username and password are required" }, { status: 400 });
    }

    try {
      const user = await authenticateCredentials(username.trim(), password.trim());
      if (!user) {
        return NextResponse.json({ error: "Invalid username or password" }, { status: 401 });
      }

      await createSession(user);
      return NextResponse.json({ success: true, user });
    } catch (err: any) {
      return NextResponse.json({ error: err.message || "Login failed" }, { status: 403 });
    }
  } catch (err) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
