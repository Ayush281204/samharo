"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import AppLayout from "./components/AppLayout";

const PRIORITY_COLORS = {
  high: { text: "hsl(0 84% 55%)", bg: "hsl(0 84% 55% / 0.08)", border: "hsl(0 84% 55% / 0.2)" },
  medium: { text: "hsl(35 90% 45%)", bg: "hsl(35 90% 45% / 0.08)", border: "hsl(35 90% 45% / 0.2)" },
  low: { text: "hsl(var(--muted-foreground))", bg: "hsl(var(--muted))", border: "hsl(var(--border))" },
};

export default function DashboardPage() {
  const { data: session } = useSession();
  const [data, setData] = useState(null);
  const firstName = session?.user?.name?.split(" ")[0] || "Student";

  useEffect(() => {
    fetch("/api/dashboard").then(r => r.json()).then(setData);
  }, []);

  const pendingTasks = data?.priorityTasks || [];
  const todayClasses = data?.todayClasses || [];
  const upcomingEvents = data?.upcomingEvents || [];
  const pendingCount = data?.pendingCount ?? "...";
  const classCount = todayClasses.length;
  const eventCount = upcomingEvents.length;

  return (
    <AppLayout title="Home">
      <div style={{ padding: "24px 32px 40px", maxWidth: "1600px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "24px" }}>

        {/* Hero Banner */}
        <div className="card" style={{
          position: "relative", overflow: "hidden",
          background: "linear-gradient(135deg, hsl(var(--card)) 0%, hsl(var(--muted) / 0.3) 100%)",
          borderRadius: "1.25rem",
        }}>
          <div style={{
            position: "absolute", inset: 0, zIndex: 0,
            backgroundImage: "radial-gradient(ellipse at 80% 50%, hsl(var(--primary) / 0.08) 0%, transparent 70%)",
          }} />
          <div style={{
            position: "relative", zIndex: 1,
            padding: "40px 40px", display: "flex", flexWrap: "wrap",
            alignItems: "center", justifyContent: "space-between", gap: "24px",
          }}>
            <div style={{ maxWidth: "600px" }}>
              <h1 style={{
                fontSize: "clamp(1.75rem, 3vw, 2.25rem)",
                fontFamily: "var(--font-display)", fontWeight: 700,
                color: "hsl(var(--foreground))", marginBottom: "12px",
                lineHeight: 1.2,
              }}>
                Welcome back, {firstName}! <span style={{ display: "inline-block" }}>👋</span>
              </h1>
              <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "1.1rem", lineHeight: 1.6 }}>
                You have <strong style={{ color: "hsl(var(--foreground))" }}>{pendingCount} pending tasks</strong> and{" "}
                <strong style={{ color: "hsl(var(--foreground))" }}>{classCount} classes</strong> today. Let&apos;s make it a great day.
              </p>
            </div>
            <Link href="/ai-chat" style={{ textDecoration: "none", flexShrink: 0 }}>
              <button className="btn btn-default btn-lg" style={{ borderRadius: "12px", boxShadow: "0 8px 24px hsl(var(--primary) / 0.25)" }}>
                <BotIcon /> Ask AI Assistant
              </button>
            </Link>
          </div>
        </div>

        {/* Main grid */}
        <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 2fr) minmax(0, 1fr)", gap: "24px" }}>

          {/* Left column */}
          <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
            {/* Stats cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px" }}>
              <div className="card stat-primary" style={{ padding: "24px", border: "none", boxShadow: "0 4px 12px hsl(var(--primary) / 0.05)" }}>
                <div className="icon-primary" style={{ width: "48px", height: "48px", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "16px" }}>
                  <CheckSquareIcon style={{ width: "24px", height: "24px" }} />
                </div>
                <div style={{ fontSize: "2rem", fontWeight: 700, fontFamily: "var(--font-display)", color: "hsl(var(--foreground))", lineHeight: 1, marginBottom: "4px" }}>{pendingCount}</div>
                <div style={{ fontSize: "0.875rem", fontWeight: 500, color: "hsl(var(--muted-foreground))" }}>Pending Tasks</div>
              </div>
              <div className="card" style={{ padding: "24px", border: "none", background: "hsl(var(--accent) / 0.3)", boxShadow: "0 4px 12px hsl(var(--accent) / 0.05)" }}>
                <div style={{ width: "48px", height: "48px", borderRadius: "12px", background: "hsl(var(--accent))", color: "hsl(var(--accent-foreground))", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "16px" }}>
                  <CalendarIcon style={{ width: "24px", height: "24px" }} />
                </div>
                <div style={{ fontSize: "2rem", fontWeight: 700, fontFamily: "var(--font-display)", color: "hsl(var(--foreground))", lineHeight: 1, marginBottom: "4px" }}>{classCount}</div>
                <div style={{ fontSize: "0.875rem", fontWeight: 500, color: "hsl(var(--muted-foreground))" }}>Classes Today</div>
              </div>
              <div className="card stat-emerald" style={{ padding: "24px", border: "none", boxShadow: "0 4px 12px rgba(16,185,129,0.05)" }}>
                <div className="icon-emerald" style={{ width: "48px", height: "48px", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "16px" }}>
                  <StarIcon style={{ width: "24px", height: "24px" }} />
                </div>
                <div style={{ fontSize: "2rem", fontWeight: 700, fontFamily: "var(--font-display)", color: "hsl(var(--foreground))", lineHeight: 1, marginBottom: "4px" }}>{eventCount}</div>
                <div style={{ fontSize: "0.875rem", fontWeight: 500, color: "hsl(var(--muted-foreground))" }}>Upcoming Events</div>
              </div>
            </div>

            {/* Priority Tasks */}
            <div className="card" style={{ overflow: "hidden" }}>
              <div style={{ padding: "20px 24px", borderBottom: "1px solid hsl(var(--border) / 0.5)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <h3 style={{ fontSize: "1.15rem", fontWeight: 700, color: "hsl(var(--foreground))" }}>Priority Tasks</h3>
                <Link href="/tasks" style={{ textDecoration: "none" }}>
                  <button className="btn btn-ghost btn-sm" style={{ color: "hsl(var(--primary))", display: "flex", alignItems: "center", gap: "4px" }}>
                    View All <ArrowRightIcon style={{ width: "16px", height: "16px" }} />
                  </button>
                </Link>
              </div>
              <div>
                {pendingTasks.length === 0 ? (
                  <div style={{ padding: "32px", textAlign: "center", color: "hsl(var(--muted-foreground))" }}>
                    {data === null ? "Loading..." : "🎉 No pending tasks!"}
                  </div>
                ) : pendingTasks.map((task, i) => {
                  const pc = PRIORITY_COLORS[task.priority] || PRIORITY_COLORS.low;
                  return (
                    <div key={task.id} style={{
                      padding: "16px 24px", borderBottom: i < pendingTasks.length - 1 ? "1px solid hsl(var(--border) / 0.5)" : "none",
                      display: "flex", alignItems: "center", gap: "16px",
                      transition: "background 0.15s", cursor: "default",
                    }}
                      onMouseEnter={e => e.currentTarget.style.background = "hsl(var(--muted) / 0.3)"}
                      onMouseLeave={e => e.currentTarget.style.background = ""}
                    >
                      <div style={{ width: "40px", height: "40px", borderRadius: "50%", background: "hsl(var(--primary) / 0.1)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <CheckSquareIcon style={{ width: "18px", height: "18px", color: "hsl(var(--primary))" }} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontWeight: 600, fontSize: "0.875rem", color: "hsl(var(--foreground))", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{task.title}</p>
                        <p style={{ fontSize: "0.75rem", color: "hsl(var(--muted-foreground))", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {task.subject} {task.due && `· Due ${new Date(task.due).toLocaleDateString("en-US", { month: "short", day: "numeric" })}`}
                        </p>
                      </div>
                      <span style={{
                        fontSize: "0.7rem", fontWeight: 700, padding: "3px 10px",
                        borderRadius: "6px", border: `1px solid ${pc.border}`,
                        color: pc.text, background: pc.bg, flexShrink: 0, textTransform: "capitalize",
                      }}>
                        {task.priority}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right column */}
          <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
            {/* Today's Schedule */}
            <div className="card" style={{ overflow: "hidden", background: "linear-gradient(to bottom, hsl(var(--card)), hsl(var(--muted) / 0.1))" }}>
              <div style={{ padding: "20px 24px", borderBottom: "1px solid hsl(var(--border) / 0.5)" }}>
                <h3 style={{ fontSize: "1.15rem", fontWeight: 700, color: "hsl(var(--foreground))", display: "flex", alignItems: "center", gap: "8px" }}>
                  <CalendarIcon style={{ width: "18px", height: "18px", color: "hsl(var(--primary))" }} />
                  Today&apos;s Schedule
                </h3>
              </div>
              <div style={{ padding: "20px 24px" }}>
                {todayClasses.length === 0 ? (
                  <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "0.875rem", textAlign: "center", padding: "20px 0" }}>
                    {data === null ? "Loading..." : "No classes today 🎉"}
                  </p>
                ) : (
                  <div style={{ position: "relative", paddingLeft: "24px" }}>
                    <div style={{ position: "absolute", left: "8px", top: "8px", bottom: "8px", width: "2px", background: "hsl(var(--border) / 0.5)" }} />
                    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                      {todayClasses.map(cls => (
                        <div key={cls.id} style={{ position: "relative" }}>
                          <div className={cls.color} style={{ position: "absolute", left: "-20px", top: "8px", width: "10px", height: "10px", borderRadius: "50%", outline: "4px solid hsl(var(--card))" }} />
                          <div style={{ padding: "14px 16px", borderRadius: "12px", border: "1px solid hsl(var(--border))", background: "hsl(var(--card))", boxShadow: "0 1px 4px rgba(0,0,0,0.04)", transition: "all 0.2s" }}
                            onMouseEnter={e => e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.08)"}
                            onMouseLeave={e => e.currentTarget.style.boxShadow = "0 1px 4px rgba(0,0,0,0.04)"}
                          >
                            <div style={{ fontSize: "0.7rem", fontWeight: 600, color: "hsl(var(--primary))", marginBottom: "4px" }}>
                              {cls.start_time} – {cls.end_time}
                            </div>
                            <div style={{ fontWeight: 700, fontSize: "0.875rem", color: "hsl(var(--foreground))", marginBottom: "2px" }}>{cls.subject}</div>
                            <div style={{ fontSize: "0.75rem", color: "hsl(var(--muted-foreground))" }}>{cls.professor} · {cls.room}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <Link href="/schedule" style={{ textDecoration: "none" }}>
                  <button className="btn btn-ghost btn-sm" style={{ width: "100%", marginTop: "16px", color: "hsl(var(--primary))", justifyContent: "center" }}>
                    View Full Schedule <ArrowRightIcon style={{ width: "14px", height: "14px" }} />
                  </button>
                </Link>
              </div>
            </div>

            {/* Upcoming Events */}
            <div className="card" style={{ overflow: "hidden" }}>
              <div style={{ padding: "20px 24px", borderBottom: "1px solid hsl(var(--border) / 0.5)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <h3 style={{ fontSize: "1.15rem", fontWeight: 700, color: "hsl(var(--foreground))" }}>Upcoming Events</h3>
                <Link href="/events" style={{ textDecoration: "none" }}>
                  <button className="btn btn-ghost btn-sm" style={{ color: "hsl(var(--primary))" }}>View All</button>
                </Link>
              </div>
              <div style={{ padding: "12px 16px", display: "flex", flexDirection: "column", gap: "8px" }}>
                {upcomingEvents.length === 0 ? (
                  <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "0.875rem", textAlign: "center", padding: "20px 0" }}>
                    {data === null ? "Loading..." : "No upcoming events"}
                  </p>
                ) : upcomingEvents.map(ev => (
                  <div key={ev.id} style={{
                    display: "flex", alignItems: "center", gap: "12px",
                    padding: "10px 12px", borderRadius: "10px",
                    cursor: "pointer", transition: "background 0.15s",
                  }}
                    onMouseEnter={e => e.currentTarget.style.background = "hsl(var(--muted) / 0.4)"}
                    onMouseLeave={e => e.currentTarget.style.background = ""}
                  >
                    <div style={{ width: "36px", height: "36px", borderRadius: "8px", background: "hsl(var(--primary) / 0.1)", color: "hsl(var(--primary))", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <StarIcon style={{ width: "16px", height: "16px" }} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontWeight: 600, fontSize: "0.85rem", color: "hsl(var(--foreground))", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{ev.title}</p>
                      <p style={{ fontSize: "0.75rem", color: "hsl(var(--muted-foreground))" }}>{ev.date} · {ev.category}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Quick action cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px" }}>
          {[
            { href: "/ai-chat", icon: "🤖", title: "AI Assistant", desc: "Ask questions, get help with studies" },
            { href: "/wellbeing", icon: "💚", title: "Wellbeing Support", desc: "Mental health & student support" },
            { href: "/opportunities", icon: "🚀", title: "Opportunities", desc: "Internships & placement listings" },
          ].map(item => (
            <Link key={item.href} href={item.href} style={{ textDecoration: "none" }}>
              <div className="card card-hover" style={{ padding: "24px" }}>
                <div style={{ fontSize: "2rem", marginBottom: "12px" }}>{item.icon}</div>
                <h3 style={{ fontSize: "1rem", fontWeight: 700, color: "hsl(var(--foreground))", marginBottom: "4px" }}>{item.title}</h3>
                <p style={{ fontSize: "0.8rem", color: "hsl(var(--muted-foreground))" }}>{item.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}

/* Icons */
function BotIcon() { return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2M22 14h-2M15 13v2M9 13v2"/></svg>; }
function CheckSquareIcon({ style }) { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>; }
function CalendarIcon({ style }) { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}><rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>; }
function StarIcon({ style }) { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>; }
function ArrowRightIcon({ style }) { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>; }
