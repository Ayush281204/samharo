"use client";
import { useState, useEffect } from "react";
import AppLayout from "../components/AppLayout";
import Toast from "../components/Toast";

const CATEGORIES = ["Academic","Cultural","Technical","Sports","Workshop","Seminar"];

const CATEGORY_STYLES = {
  Academic:  "badge-academic",
  Cultural:  "badge-cultural",
  Technical: "badge-technical",
  Sports:    "badge-sports",
  Workshop:  "badge-workshop",
  Seminar:   "badge-seminar",
};

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterCategory, setFilterCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [toast, setToast] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: "", description: "", category: "Seminar",
    organizer: "", date: "", time: "", venue: "",
  });

  useEffect(() => {
    fetch("/api/events").then(r => r.json()).then(data => {
      setEvents(Array.isArray(data) ? data : []);
      setLoading(false);
    });
  }, []);

  const filtered = events.filter(ev => {
    const matchCat = filterCategory === "all" || ev.category === filterCategory;
    const matchSearch = !searchQuery || ev.title.toLowerCase().includes(searchQuery.toLowerCase()) || ev.organizer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  const handleHost = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);

    const res = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const created = await res.json();
    setEvents(prev => [created, ...prev]);
    setToast("Event created successfully!");
    setShowModal(false);
    setSaving(false);
    setForm({ title: "", description: "", category: "Seminar", organizer: "", date: "", time: "", venue: "" });
  };

  const handleRegister = async (id) => {
    await fetch(`/api/events/${id}/register`, { method: "POST" });
    setEvents(prev => prev.map(ev => ev.id === id ? { ...ev, is_registered: 1 } : ev));
    setToast("Successfully registered!");
  };

  return (
    <AppLayout title="Events">
      {toast && <Toast message={toast} type="success" onClose={() => setToast(null)} />}

      <div style={{ padding: "24px 32px 40px", maxWidth: "1600px", margin: "0 auto" }}>
        {/* Page Header */}
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "24px", marginBottom: "24px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <h1 style={{ fontSize: "clamp(1.75rem, 4vw, 2.25rem)", fontFamily: "var(--font-display)", fontWeight: 700, color: "hsl(var(--foreground))" }}>
              Campus Events
            </h1>
            <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "1.1rem", maxWidth: "48rem" }}>
              Discover and participate in upcoming activities, workshops, and fests around the campus.
            </p>
          </div>
          <button
            className="btn btn-default btn-lg"
            style={{ borderRadius: "12px", boxShadow: "0 4px 12px hsl(var(--primary) / 0.2)", flexShrink: 0 }}
            onClick={() => setShowModal(true)}
          >
            <PlusIcon /> Host Event
          </button>
        </div>

        {/* Stats row */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "16px", marginBottom: "24px" }}>
          {[
            { label: "Total Events", value: events.length, iconClass: "icon-primary", statClass: "stat-primary", Icon: CalendarIcon },
            { label: "Upcoming", value: events.length, iconClass: "icon-emerald", statClass: "stat-emerald", Icon: StarIcon },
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

        {/* Filters + Search */}
        <div className="card" style={{ padding: "8px", marginBottom: "24px", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "4px", overflowX: "auto", padding: "4px" }}>
            <button className={`btn btn-sm ${filterCategory === "all" ? "btn-default" : "btn-ghost"}`} style={{ borderRadius: "8px" }} onClick={() => setFilterCategory("all")}>
              All Events
            </button>
            {CATEGORIES.map(cat => (
              <button key={cat} className={`btn btn-sm ${filterCategory === cat ? "btn-default" : "btn-ghost"}`} style={{ borderRadius: "8px" }} onClick={() => setFilterCategory(filterCategory === cat ? "all" : cat)}>
                {cat}
              </button>
            ))}
          </div>
          <div style={{ position: "relative" }}>
            <SearchIcon style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", width: "16px", height: "16px", color: "hsl(var(--muted-foreground))" }} />
            <input className="form-input" style={{ paddingLeft: "36px", width: "220px", background: "hsl(var(--background))", borderRadius: "10px" }} placeholder="Search events..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
          </div>
        </div>

        {/* Events Grid */}
        {loading ? (
          <div style={{ textAlign: "center", padding: "80px", color: "hsl(var(--muted-foreground))" }}>Loading events...</div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "80px 24px", color: "hsl(var(--muted-foreground))" }}>
            <CalendarIcon style={{ width: "64px", height: "64px", margin: "0 auto 16px", opacity: 0.2 }} />
            <h3 style={{ fontSize: "1.25rem", fontWeight: 600, marginBottom: "4px" }}>No events found</h3>
            <p>Try adjusting your search or filters.</p>
          </div>
        ) : (
          <div className="events-grid">
            {filtered.map((ev, i) => (
              <EventCard key={ev.id} event={ev} animDelay={i * 0.05} onRegister={handleRegister} />
            ))}
          </div>
        )}
      </div>

      {/* Host Event Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" style={{ maxWidth: "500px" }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Create New Event</h2>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowModal(false)}>
                <XIcon />
              </button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleHost} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                <div>
                  <label className="form-label">Event Title *</label>
                  <input className="form-input" placeholder="e.g. Python Workshop" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required />
                </div>
                <div>
                  <label className="form-label">Description</label>
                  <textarea className="form-input" style={{ resize: "none", height: "80px" }} placeholder="Describe the event..." value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                  <div>
                    <label className="form-label">Category</label>
                    <select className="form-select" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                      {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="form-label">Organizer</label>
                    <input className="form-input" placeholder="Club / Dept." value={form.organizer} onChange={e => setForm(f => ({ ...f, organizer: e.target.value }))} />
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                  <div>
                    <label className="form-label">Date</label>
                    <input type="date" className="form-input" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
                  </div>
                  <div>
                    <label className="form-label">Time</label>
                    <input type="time" className="form-input" value={form.time} onChange={e => setForm(f => ({ ...f, time: e.target.value }))} />
                  </div>
                </div>
                <div>
                  <label className="form-label">Venue</label>
                  <input className="form-input" placeholder="e.g. Auditorium A" value={form.venue} onChange={e => setForm(f => ({ ...f, venue: e.target.value }))} />
                </div>
                <div className="modal-footer" style={{ padding: 0, marginTop: "8px" }}>
                  <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-default" disabled={saving}>{saving ? "Creating..." : "Create Event"}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}

function EventCard({ event, animDelay = 0, onRegister }) {
  return (
    <div className="card card-hover" style={{ height: "100%", display: "flex", flexDirection: "column", borderRadius: "1rem", overflow: "hidden", animationDelay: `${animDelay}s` }}>
      <div style={{ padding: "20px 20px 16px", background: "linear-gradient(to bottom, hsl(var(--muted) / 0.5), transparent)", position: "relative" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
          <span className={`badge ${CATEGORY_STYLES[event.category] || "badge-outline"}`} style={{ padding: "4px 12px", fontSize: "0.75rem", fontWeight: 600, borderRadius: "6px" }}>
            {event.category}
          </span>
        </div>
        <h3 style={{ fontSize: "1.15rem", fontWeight: 700, color: "hsl(var(--foreground))", lineHeight: "1.3", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
          {event.title}
        </h3>
      </div>

      <div style={{ flex: 1, padding: "0 20px 16px", display: "flex", flexDirection: "column", gap: "16px" }}>
        <p style={{ fontSize: "0.875rem", color: "hsl(var(--muted-foreground))", lineHeight: "1.6", display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
          {event.description}
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: "10px", paddingTop: "8px" }}>
          <div style={{ display: "flex", alignItems: "center", fontSize: "0.875rem", fontWeight: 500, color: "hsl(var(--foreground))" }}>
            <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: "hsl(var(--primary) / 0.1)", display: "flex", alignItems: "center", justifyContent: "center", marginRight: "12px", flexShrink: 0 }}>
              <CalendarIcon style={{ width: "16px", height: "16px", color: "hsl(var(--primary))" }} />
            </div>
            {event.date} <span style={{ margin: "0 8px", color: "hsl(var(--muted-foreground))" }}>•</span> {event.time}
          </div>
          <div style={{ display: "flex", alignItems: "center", fontSize: "0.875rem", fontWeight: 500, color: "hsl(var(--foreground))" }}>
            <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: "rgba(245,158,11,0.1)", display: "flex", alignItems: "center", justifyContent: "center", marginRight: "12px", flexShrink: 0 }}>
              <MapPinIcon style={{ width: "16px", height: "16px", color: "#d97706" }} />
            </div>
            {event.venue}
          </div>
          <div style={{ display: "flex", alignItems: "center", fontSize: "0.875rem", fontWeight: 500, color: "hsl(var(--foreground))" }}>
            <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: "rgba(16,185,129,0.1)", display: "flex", alignItems: "center", justifyContent: "center", marginRight: "12px", flexShrink: 0 }}>
              <UsersIcon style={{ width: "16px", height: "16px", color: "#059669" }} />
            </div>
            Organized by {event.organizer}
          </div>
        </div>
      </div>

      <div style={{ padding: "12px 20px 20px", borderTop: "1px solid hsl(var(--border) / 0.5)", background: "hsl(var(--muted) / 0.1)" }}>
        {event.is_registered ? (
          <button className="btn btn-secondary" style={{ width: "100%", borderRadius: "10px" }} disabled>
            ✓ Registered
          </button>
        ) : (
          <button
            className="btn btn-default"
            style={{ width: "100%", borderRadius: "10px" }}
            disabled={!event.registration_link}
            onClick={() => onRegister(event.id)}
          >
            {event.registration_link ? <><span>Register Now</span> <ArrowRightIcon /></> : "No Registration Required"}
          </button>
        )}
      </div>
    </div>
  );
}

/* Icons */
function PlusIcon() { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>; }
function XIcon() { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>; }
function SearchIcon({ style }) { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>; }
function CalendarIcon({ style }) { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}><rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>; }
function StarIcon({ style }) { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>; }
function MapPinIcon({ style }) { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>; }
function UsersIcon({ style }) { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>; }
function ArrowRightIcon() { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>; }
