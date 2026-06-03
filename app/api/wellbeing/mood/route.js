import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();
  const logs = db.prepare(
    "SELECT * FROM mood_logs WHERE user_id = ? ORDER BY created_at DESC LIMIT 30"
  ).all(session.user.id);

  return NextResponse.json(logs);
}

export async function POST(req) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { mood, note } = await req.json();
  if (mood === undefined || mood < 1 || mood > 5) {
    return NextResponse.json({ error: "Mood must be 1-5" }, { status: 400 });
  }

  const db = getDb();
  const result = db.prepare(
    "INSERT INTO mood_logs (user_id, mood, note) VALUES (?, ?, ?)"
  ).run(session.user.id, mood, note || "");

  const log = db.prepare("SELECT * FROM mood_logs WHERE id = ?").get(result.lastInsertRowid);
  return NextResponse.json(log, { status: 201 });
}
