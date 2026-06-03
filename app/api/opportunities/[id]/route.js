import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function DELETE(req, { params }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const db = getDb();
  const opp = db.prepare("SELECT id, posted_by FROM opportunities WHERE id = ?").get(id);
  if (!opp) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (String(opp.posted_by) !== String(session.user.id)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  db.prepare("DELETE FROM opportunities WHERE id = ?").run(id);
  return NextResponse.json({ success: true });
}
