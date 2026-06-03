import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function PATCH(req, { params }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();
  const db = getDb();

  const task = db.prepare("SELECT * FROM tasks WHERE id = ? AND user_id = ?").get(id, session.user.id);
  if (!task) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const updated = { ...task, ...body };
  db.prepare(
    "UPDATE tasks SET title=?, subject=?, due=?, priority=?, status=?, description=? WHERE id=?"
  ).run(updated.title, updated.subject, updated.due, updated.priority, updated.status, updated.description, id);

  return NextResponse.json(db.prepare("SELECT * FROM tasks WHERE id = ?").get(id));
}

export async function DELETE(req, { params }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const db = getDb();
  const task = db.prepare("SELECT id FROM tasks WHERE id = ? AND user_id = ?").get(id, session.user.id);
  if (!task) return NextResponse.json({ error: "Not found" }, { status: 404 });

  db.prepare("DELETE FROM tasks WHERE id = ?").run(id);
  return NextResponse.json({ success: true });
}
