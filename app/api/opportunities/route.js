import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();
  const opps = db.prepare(`
    SELECT o.*,
      (SELECT COUNT(*) FROM opportunity_applications a WHERE a.opportunity_id = o.id AND a.user_id = ?) as is_applied
    FROM opportunities o
    ORDER BY o.created_at DESC
  `).all(session.user.id);

  return NextResponse.json(opps.map(o => ({
    ...o,
    skills: JSON.parse(o.skills || "[]"),
  })));
}

export async function POST(req) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { title, company, type, location, stipend, duration, deadline, skills, description } = await req.json();
  if (!title?.trim() || !company?.trim()) {
    return NextResponse.json({ error: "Title and company required" }, { status: 400 });
  }

  const skillsArr = Array.isArray(skills) ? skills : (skills || "").split(",").map(s => s.trim()).filter(Boolean);
  const db = getDb();
  const result = db.prepare(
    "INSERT INTO opportunities (title, company, type, location, stipend, duration, deadline, skills, description, logo, color, posted_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
  ).run(
    title.trim(), company.trim(), type || "Internship",
    location || "", stipend || "", duration || "", deadline || "",
    JSON.stringify(skillsArr), description || "",
    company.slice(0, 2).toUpperCase(), "#6366f1",
    session.user.id
  );

  const opp = db.prepare("SELECT * FROM opportunities WHERE id = ?").get(result.lastInsertRowid);
  return NextResponse.json({ ...opp, skills: JSON.parse(opp.skills), is_applied: 0 }, { status: 201 });
}
