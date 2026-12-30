import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const user = await getSession();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized. Admin access required." }, { status: 403 });
    }

    const body = await req.json();
    let enabled: boolean;

    if (typeof body.enabled === "boolean") {
      enabled = body.enabled;
    } else {
      // Toggle current value if not specified
      enabled = !(await db.isNormalUserEnabled());
    }

    await db.setNormalUserEnabled(enabled);

    return NextResponse.json({
      success: true,
      normalUserEnabled: enabled,
    });
  } catch (err) {
    return NextResponse.json({ error: "Failed to update access setting" }, { status: 500 });
  }
}
