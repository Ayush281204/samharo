"use client";
import { useState, useEffect } from "react";
import AppLayout from "../components/AppLayout";
import Toast from "../components/Toast";

const DAYS = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
const SHORT_DAYS = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];

const COLORS = [
  { id: "chip-blue",    name: "Blue" },
  { id: "chip-indigo",  name: "Indigo" },
  { id: "chip-purple",  name: "Purple" },
  { id: "chip-pink",    name: "Pink" },
  { id: "chip-amber",   name: "Amber" },
  { id: "chip-emerald", name: "Emerald" },
  { id: "chip-rose",    name: "Rose" },
];

const todayName = DAYS[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1];

export default function SchedulePage() {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [toast, setToast] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    subject: "", professor: "", room: "",
    day_of_week: "Monday", start_time: "09:00", end_time: "10:00",
    color: "chip-indigo",
  });

  useEffect(() => {
    fetch("/api/schedule").then(r => r.json()).then(data => {
      setClasses(Array.isArray(data) ? data : []);
      setLoading(false);
    });
  }, []);

  const todayClasses = classes.filter(c => c.day_of_week === todayName)
    .sort((a, b) => a.start_time.localeCompare(b.start_time));

  const addClass = async (e) => {
    e.preventDefault();
    if (!form.subject.trim()) return;
    setSaving(true);

    const res = await fetch("/api/schedule", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const created = await res.json();
    setClasses(prev => [...prev, created]);
    setToast("Class added successfully!");
    setShowModal(false);
    setSaving(false);
    setForm({ subject: "", professor: "", room: "", day_of_week: "Monday", start_time: "09:00", end_time: "10:00", color: "chip-indigo" });
  };

  const removeClass = async (id) => {
    await fetch(`/api/schedule/${id}`, { method: "DELETE" });
    setClasses(prev => prev.filter(c => c.id !== id));
    setToast("Class removed");
  };

  return (
    <AppLayout title="Schedule">
      {toast && <Toast message={toast} type="success" onClose={() => setToast(null)} />}

      <div style={{ padding: "24px 32px 40px", maxWidth: "1600px", margin: "0 auto" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginBottom: "24px" }}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", justifyContent: "space-between", gap: "16px" }}>
            <div>
              <h1 style={{ fontSize: "2rem", fontFamily: "var(--font-display)", fontWeight: 700, color: "hsl(var(--foreground))", marginBottom: "4px" }}>Weekly Schedule</h1>
              <p style={{ color: "hsl(var(--muted-foreground))", marginTop: "4px" }}>Manage your classes and lectures.</p>
            </div>
            <button className="btn btn-default" style={{ borderRadius: "12px", boxShadow: "0 4px 12px hsl(var(--primary) / 0.2)" }} onClick={() => setShowModal(true)}>
              <PlusIcon /> Add Class
            </button>
          </div>
        </div>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "16px", marginBottom: "24px" }}>
          {[
            { label: "Classes Today", value: todayClasses.length, iconClass: "icon-primary", statClass: "stat-primary", Icon: CalendarIcon },
            { label: "Total Weekly", value: classes.length, iconClass: "icon-blue", statClass: "stat-blue", Icon: BookIcon },
            { label: "Subjects", value: new Set(classes.map(c => c.subject)).size, iconClass: "icon-emerald", statClass: "stat-emerald", Icon: GraduationIcon },
          ].map((s, i) => (
            <div key={i} className={`card ${s.statClass}`} style={{ padding: "24px" }}>
              <div className={s.iconClass} style={{ width: "48px", height: "48px", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "16px" }}>
                <s.Icon style={{ width: "24px", height: "24px" }} />
              </div>
              <div style={{ fontSize: "2rem", fontWeight: 700, fontFamily: "var(--font-display)", color: "hsl(var(--foreground))", marginBottom: "4px", lineHeight: 1 }}>{s.value}</div>
              <div style={{ fontSize: "0.875rem", color: "hsl(var(--muted-foreground))", fontWeight: 500 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Weekly Grid */}
        <div className="card" style={{ overflow: "hidden", marginBottom: "24px" }}>
          <div style={{ overflowX: "auto" }}>
            <div className="schedule-grid">
              {loading ? (
                <div style={{ gridColumn: "1 / -1", padding: "60px", textAlign: "center", color: "hsl(var(--muted-foreground))" }}>Loading...</div>
              ) : DAYS.map((day, di) => {
                const dayClasses = classes.filter(c => c.day_of_week === day).sort((a, b) => a.start_time.localeCompare(b.start_time));
                const isToday = day === todayName;
                return (
                  <div key={day} className="schedule-day-col">
                    <div className="schedule-day-header" style={isToday ? { color: "hsl(var(--primary))", background: "hsl(var(--primary) / 0.05)" } : {}}>
                      {SHORT_DAYS[di]}
                      {isToday && <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "hsl(var(--primary))", margin: "4px auto 0" }} />}
                    </div>
                    <div className="schedule-day-body">
                      {dayClasses.length === 0 ? (
                        <div style={{ padding: "32px 8px", textAlign: "center", fontSize: "0.75rem", color: "hsl(var(--muted-foreground) / 0.5)", fontStyle: "italic" }}>Empty</div>
                      ) : dayClasses.map(cls => (
                        <div key={cls.id} className={`class-chip ${cls.color}`}>
                          <button className="class-chip-delete" onClick={() => removeClass(cls.id)} aria-label="Remove class">
                            <XIcon style={{ width: "12px", height: "12px" }} />
                          </button>
                          <div style={{ fontSize: "0.7rem", fontWeight: 500, opacity: 0.9, display: "flex", alignItems: "center", marginBottom: "6px" }}>
                            <ClockIcon style={{ width: "10px", height: "10px", marginRight: "4px" }} />
                            {cls.start_time}
                          </div>
                          <p style={{ fontWeight: 700, fontSize: "0.8125rem", lineHeight: "1.3", marginBottom: "6px" }}>{cls.subject}</p>
                          <div style={{ fontSize: "0.7rem", opacity: 0.85 }}>
                            <div>{cls.professor}</div>
                            <div>{cls.room}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Today's Classes detail */}
        {todayClasses.length > 0 && (
          <div className="card" style={{ overflow: "hidden" }}>
            <div style={{ padding: "20px 24px", borderBottom: "1px solid hsl(var(--border) / 0.5)" }}>
              <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "hsl(var(--foreground))" }}>Today&apos;s Classes — {todayName}</h3>
            </div>
            <div style={{ padding: "16px 24px", display: "flex", flexDirection: "column", gap: "12px" }}>
              {todayClasses.map(cls => (
                <div key={cls.id} style={{ display: "flex", alignItems: "center", gap: "16px", padding: "14px 16px", borderRadius: "12px", background: "hsl(var(--muted) / 0.3)", border: "1px solid hsl(var(--border) / 0.5)" }}>
                  <div className={cls.color} style={{ width: "4px", height: "48px", borderRadius: "100px", flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: "0.95rem", color: "hsl(var(--foreground))" }}>{cls.subject}</div>
                    <div style={{ fontSize: "0.78rem", color: "hsl(var(--muted-foreground))", marginTop: "2px" }}>
                      {cls.start_time} – {cls.end_time} · {cls.room} · {cls.professor}
                    </div>
                  </div>
                  <button className="btn btn-ghost btn-sm" style={{ color: "hsl(var(--destructive))" }} onClick={() => removeClass(cls.id)}>Remove</button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Add Class Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" style={{ maxWidth: "425px" }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Add New Class</h2>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowModal(false)}><XIcon /></button>
            </div>
            <div className="modal-body">
              <form onSubmit={addClass} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                <div>
                  <label className="form-label">Subject *</label>
                  <input className="form-input" placeholder="Data Structures" value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} required />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                  <div>
                    <label className="form-label">Professor</label>
                    <input className="form-input" placeholder="Dr. Smith" value={form.professor} onChange={e => setForm(f => ({ ...f, professor: e.target.value }))} />
                  </div>
                  <div>
                    <label className="form-label">Room</label>
                    <input className="form-input" placeholder="CS-101" value={form.room} onChange={e => setForm(f => ({ ...f, room: e.target.value }))} />
                  </div>
                </div>
                <div>
                  <label className="form-label">Day of Week</label>
                  <select className="form-select" value={form.day_of_week} onChange={e => setForm(f => ({ ...f, day_of_week: e.target.value }))}>
                    {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                  <div>
                    <label className="form-label">Start Time</label>
                    <input type="time" className="form-input" value={form.start_time} onChange={e => setForm(f => ({ ...f, start_time: e.target.value }))} />
                  </div>
                  <div>
                    <label className="form-label">End Time</label>
                    <input type="time" className="form-input" value={form.end_time} onChange={e => setForm(f => ({ ...f, end_time: e.target.value }))} />
                  </div>
                </div>
                <div>
                  <label className="form-label">Color</label>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                    {COLORS.map(c => (
                      <div key={c.id} onClick={() => setForm(f => ({ ...f, color: c.id }))} className={c.id} style={{ width: "28px", height: "28px", borderRadius: "50%", cursor: "pointer", transition: "all 0.15s", border: form.color === c.id ? "3px solid hsl(var(--foreground))" : "3px solid transparent", transform: form.color === c.id ? "scale(1.15)" : "scale(1)", opacity: form.color === c.id ? 1 : 0.7 }} />
                    ))}
                  </div>
                </div>
                <div className="modal-footer" style={{ padding: 0, marginTop: "8px" }}>
                  <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-default" disabled={saving}>{saving ? "Adding..." : "Add Class"}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}

/* Icons */
function PlusIcon() { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>; }
function XIcon({ style }) { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>; }
function ClockIcon({ style }) { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>; }
function CalendarIcon({ style }) { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}><rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>; }
function BookIcon({ style }) { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>; }
function GraduationIcon({ style }) { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>; }
