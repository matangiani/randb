import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSession();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const entry = await db.getEntryById(id);

    if (!entry) {
      return NextResponse.json({ error: "Entry not found" }, { status: 404 });
    }

    return NextResponse.json(entry);
  } catch (err) {
    return NextResponse.json({ error: "Failed to fetch entry" }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSession();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden. Only administrators can edit records." }, { status: 403 });
    }

    const { id } = await params;
    const body = await req.json();

    const existing = await db.getEntryById(id);
    if (!existing) {
      return NextResponse.json({ error: "Entry not found" }, { status: 404 });
    }

    const updated = await db.updateEntry(id, {
      candidate_id: body.candidate_id !== undefined ? body.candidate_id.trim() : existing.candidate_id,
      name: body.name !== undefined ? body.name.trim() : existing.name,
      father_name: body.father_name !== undefined ? body.father_name.trim() : existing.father_name,
      post_applied_for: body.post_applied_for !== undefined ? body.post_applied_for.trim() : existing.post_applied_for,
      department: body.department !== undefined ? body.department.trim() : existing.department,
      application_no: body.application_no !== undefined ? body.application_no.trim() : existing.application_no,
      hall_ticket_no: body.hall_ticket_no !== undefined ? body.hall_ticket_no.trim() : existing.hall_ticket_no,
      date_of_application: body.date_of_application !== undefined ? body.date_of_application : existing.date_of_application,
      examination: body.examination !== undefined ? body.examination.trim() : existing.examination,
      category: body.category !== undefined ? body.category.trim() : existing.category,
      photo: body.photo !== undefined ? body.photo : existing.photo,
    });

    return NextResponse.json({ success: true, entry: updated });
  } catch (err) {
    return NextResponse.json({ error: "Failed to update entry" }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSession();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden. Only administrators can delete records." }, { status: 403 });
    }

    const { id } = await params;
    const existing = await db.getEntryById(id);
    if (!existing) {
      return NextResponse.json({ error: "Entry not found" }, { status: 404 });
    }

    await db.deleteEntry(id);
    return NextResponse.json({ success: true, id });
  } catch (err) {
    return NextResponse.json({ error: "Failed to delete entry" }, { status: 500 });
  }
}
