import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function DELETE(req, { params }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const db = getDb();
  const cls = db.prepare("SELECT id FROM schedule WHERE id = ? AND user_id = ?").get(id, session.user.id);
  if (!cls) return NextResponse.json({ error: "Not found" }, { status: 404 });

  db.prepare("DELETE FROM schedule WHERE id = ?").run(id);
  return NextResponse.json({ success: true });
}
