import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();
  const userId = session.user.id;

  const pendingCount = db.prepare("SELECT COUNT(*) as count FROM tasks WHERE user_id = ? AND status = 'pending'").get(userId).count;
  const completedCount = db.prepare("SELECT COUNT(*) as count FROM tasks WHERE user_id = ? AND status = 'completed'").get(userId).count;

  const todayName = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][new Date().getDay()];
  const todayClasses = db.prepare("SELECT * FROM schedule WHERE user_id = ? AND day_of_week = ? ORDER BY start_time").all(userId, todayName);

  const upcomingEvents = db.prepare("SELECT * FROM events ORDER BY date ASC LIMIT 3").all();

  const priorityTasks = db.prepare(
    "SELECT * FROM tasks WHERE user_id = ? AND status = 'pending' ORDER BY CASE priority WHEN 'high' THEN 0 WHEN 'medium' THEN 1 ELSE 2 END LIMIT 4"
  ).all(userId);

  return NextResponse.json({ pendingCount, completedCount, todayClasses, upcomingEvents, priorityTasks });
}
