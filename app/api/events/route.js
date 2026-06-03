import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();
  const events = db.prepare(
    "SELECT e.*, (SELECT COUNT(*) FROM event_registrations r WHERE r.event_id = e.id AND r.user_id = ?) as is_registered FROM events e ORDER BY e.date ASC, e.time ASC"
  ).all(session.user.id);

  return NextResponse.json(events);
}

export async function POST(req) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { title, description, category, date, time, venue, organizer } = await req.json();
  if (!title?.trim()) return NextResponse.json({ error: "Title required" }, { status: 400 });

  const db = getDb();
  const result = db.prepare(
    "INSERT INTO events (title, description, category, date, time, venue, organizer, registration_link, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
  ).run(title.trim(), description || "", category || "Seminar", date || "", time || "", venue || "", organizer || "", "#", session.user.id);

  const event = db.prepare("SELECT * FROM events WHERE id = ?").get(result.lastInsertRowid);
  return NextResponse.json({ ...event, is_registered: 0 }, { status: 201 });
}
