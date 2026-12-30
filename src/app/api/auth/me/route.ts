import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const user = await getSession();
    return NextResponse.json({
      user,
      normalUserEnabled: await db.isNormalUserEnabled(),
    });
  } catch (err) {
    return NextResponse.json({ user: null, normalUserEnabled: true });
  }
}
