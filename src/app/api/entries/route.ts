import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { generateUniqueId } from "@/lib/utils";

export async function GET(req: Request) {
  try {
    const user = await getSession();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized. Please login." }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "10", 10);
    const search = searchParams.get("search") || "";

    const data = await db.getEntries(page, limit, search);
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json({ error: "Failed to fetch entries" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getSession();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized. Please login." }, { status: 401 });
    }

    const body = await req.json();
    const {
      candidate_id,
      name,
      father_name,
      post_applied_for,
      department,
      application_no,
      hall_ticket_no,
      date_of_application,
      examination,
      category,
      photo,
    } = body;

    if (!name || !name.trim()) {
      return NextResponse.json({ error: "Name is required." }, { status: 400 });
    }

    // Generate internal unique 5 length ID
    const id = await generateUniqueId();

    const newEntry = await db.createEntry({
      id,
      candidate_id: candidate_id ? candidate_id.trim() : "",
      name: name.trim(),
      father_name: father_name ? father_name.trim() : "",
      post_applied_for: post_applied_for ? post_applied_for.trim() : "",
      department: department ? department.trim() : "",
      application_no: application_no ? application_no.trim() : "",
      hall_ticket_no: hall_ticket_no ? hall_ticket_no.trim() : "",
      date_of_application: date_of_application || "",
      examination: examination ? examination.trim() : "",
      category: category ? category.trim() : "",
      photo: photo || "",
    });

    return NextResponse.json({ success: true, entry: newEntry });
  } catch (err) {
    console.error("Error creating entry:", err);
    return NextResponse.json({ error: "Failed to create entry" }, { status: 500 });
  }
}
