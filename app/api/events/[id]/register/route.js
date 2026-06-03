import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function POST(req, { params }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const db = getDb();

  try {
    db.prepare(
      "INSERT INTO event_registrations (event_id, user_id) VALUES (?, ?)"
    ).run(id, session.user.id);
    return NextResponse.json({ registered: true });
  } catch {
    return NextResponse.json({ registered: true, message: "Already registered" });
  }
}
