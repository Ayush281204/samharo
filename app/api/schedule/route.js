import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();
  const classes = db.prepare(
    "SELECT * FROM schedule WHERE user_id = ? ORDER BY CASE day_of_week WHEN 'Monday' THEN 1 WHEN 'Tuesday' THEN 2 WHEN 'Wednesday' THEN 3 WHEN 'Thursday' THEN 4 WHEN 'Friday' THEN 5 WHEN 'Saturday' THEN 6 ELSE 7 END, start_time"
  ).all(session.user.id);

  return NextResponse.json(classes);
}

export async function POST(req) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { subject, professor, room, day_of_week, start_time, end_time, color } = await req.json();
  if (!subject?.trim() || !day_of_week || !start_time || !end_time) {
    return NextResponse.json({ error: "Subject, day, and times required" }, { status: 400 });
  }

  const db = getDb();
  const result = db.prepare(
    "INSERT INTO schedule (user_id, subject, professor, room, day_of_week, start_time, end_time, color) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
  ).run(session.user.id, subject.trim(), professor || "", room || "", day_of_week, start_time, end_time, color || "chip-indigo");

  const cls = db.prepare("SELECT * FROM schedule WHERE id = ?").get(result.lastInsertRowid);
  return NextResponse.json(cls, { status: 201 });
}
