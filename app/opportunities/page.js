"use client";
import { useState, useEffect } from "react";
import AppLayout from "../components/AppLayout";
import Toast from "../components/Toast";

const TYPES = ["All", "Internship", "Placement", "Research", "Part-time"];

export default function OpportunitiesPage() {
  const [opps, setOpps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [toast, setToast] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title: "", company: "", type: "Internship", location: "", stipend: "", duration: "", deadline: "", description: "", skills: "" });

  useEffect(() => {
    fetch("/api/opportunities").then(r => r.json()).then(data => {
      setOpps(Array.isArray(data) ? data : []);
      setLoading(false);
    });
  }, []);

  const filtered = filter === "All" ? opps : opps.filter(o => o.type === filter);
  const appliedCount = opps.filter(o => o.is_applied).length;

  const postOpp = async () => {
    if (!form.title.trim() || !form.company.trim()) return;
    setSaving(true);

    const res = await fetch("/api/opportunities", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const created = await res.json();
    setOpps(prev => [created, ...prev]);
    setToast({ message: "Opportunity posted!", type: "success" });
    setShowModal(false);
    setSaving(false);
    setForm({ title: "", company: "", type: "Internship", location: "", stipend: "", duration: "", deadline: "", description: "", skills: "" });
  };

  const handleApply = async (id) => {
    await fetch(`/api/opportunities/${id}/apply`, { method: "POST" });
    setOpps(prev => prev.map(o => o.id === id ? { ...o, is_applied: 1 } : o));
    setToast({ message: "Application submitted! 🎉", type: "success" });
  };

  return (
    <AppLayout title="Opportunities">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div style={{ padding: "24px 32px 40px", maxWidth: "1600px", margin: "0 auto" }}>
        {/* Page Header */}
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "24px", marginBottom: "24px" }}>
          <div>
            <h1 style={{ fontSize: "clamp(1.75rem, 4vw, 2.25rem)", fontFamily: "var(--font-display)", fontWeight: 700, color: "hsl(var(--foreground))", marginBottom: "8px" }}>
              Placements & Internships
            </h1>
            <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "1rem" }}>
              Discover opportunities that align with your career goals
            </p>
          </div>
          <button className="btn btn-default btn-lg" style={{ borderRadius: "12px", boxShadow: "0 4px 12px hsl(var(--primary) / 0.2)", flexShrink: 0 }} onClick={() => setShowModal(true)}>
            📢 Post Opportunity
          </button>
        </div>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "16px", marginBottom: "24px" }}>
          {[
            { label: "Total Listings", value: opps.length, color: "hsl(var(--primary))", bg: "hsl(var(--primary) / 0.08)", border: "hsl(var(--primary) / 0.15)" },
            { label: "Internships", value: opps.filter(o => o.type === "Internship").length, color: "#059669", bg: "hsl(145 60% 97%)", border: "hsl(145 60% 88%)" },
            { label: "Placements", value: opps.filter(o => o.type === "Placement").length, color: "#d97706", bg: "hsl(35 90% 97%)", border: "hsl(35 80% 88%)" },
            { label: "Applied", value: appliedCount, color: "#7c3aed", bg: "hsl(263 70% 97%)", border: "hsl(263 70% 88%)" },
          ].map(s => (
            <div key={s.label} className="card" style={{ padding: "20px 24px", background: s.bg, border: `1px solid ${s.border}`, display: "flex", alignItems: "center", gap: "14px" }}>
              <span style={{ fontSize: "1.75rem", fontWeight: 800, color: s.color, fontFamily: "var(--font-display)", lineHeight: 1 }}>{s.value}</span>
              <span style={{ fontSize: "0.82rem", fontWeight: 500, color: s.color }}>{s.label}</span>
            </div>
          ))}
        </div>

        {/* Filter tabs */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px", flexWrap: "wrap", gap: "12px" }}>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {TYPES.map(t => (
              <button key={t} onClick={() => setFilter(t)} className={`btn btn-sm ${filter === t ? "btn-default" : "btn-outline"}`}>
                {t}
              </button>
            ))}
          </div>
          <span style={{ fontSize: "0.875rem", color: "hsl(var(--muted-foreground))" }}>
            {filtered.length} listing{filtered.length !== 1 ? "s" : ""}
          </span>
        </div>

        {/* Cards */}
        {loading ? (
          <div style={{ textAlign: "center", padding: "80px", color: "hsl(var(--muted-foreground))" }}>Loading opportunities...</div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: "20px" }}>
            {filtered.map(opp => {
              const isApplied = !!opp.is_applied;
              const typeColor = opp.type === "Internship" ? "badge-primary" : opp.type === "Placement" ? "badge-warning" : opp.type === "Research" ? "badge-purple" : "badge-blue";
              return (
                <div key={opp.id} className="card" style={{ overflow: "hidden", transition: "all 0.25s", display: "flex", flexDirection: "column" }}
                  onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 20px 40px rgba(0,0,0,0.1)"; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}
                >
                  {/* Colored top bar */}
                  <div style={{ height: "4px", background: opp.color || "#6366f1", opacity: 0.7 }} />
                  <div style={{ padding: "20px", flex: 1, display: "flex", flexDirection: "column" }}>
                    <div style={{ display: "flex", alignItems: "flex-start", gap: "14px", marginBottom: "14px" }}>
                      <div style={{
                        width: "48px", height: "48px", borderRadius: "12px", flexShrink: 0,
                        background: (opp.color || "#6366f1") + "18",
                        border: `1px solid ${(opp.color || "#6366f1")}30`,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontWeight: 800, fontSize: "0.9rem", color: opp.color || "#6366f1",
                      }}>
                        {opp.logo}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <h3 style={{ fontSize: "1rem", fontWeight: 700, color: "hsl(var(--foreground))", marginBottom: "2px" }}>{opp.title}</h3>
                        <div style={{ fontSize: "0.82rem", color: "hsl(var(--muted-foreground))" }}>{opp.company}</div>
                      </div>
                      <span className={`badge ${typeColor}`} style={{ flexShrink: 0 }}>{opp.type}</span>
                    </div>

                    <p style={{ fontSize: "0.82rem", color: "hsl(var(--muted-foreground))", marginBottom: "14px", lineHeight: "1.6", flex: 1 }}>
                      {opp.description}
                    </p>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "14px" }}>
                      {[
                        { icon: "📍", text: opp.location },
                        { icon: "💰", text: opp.stipend },
                        { icon: "⏱", text: opp.duration },
                        { icon: "📅", text: `Due: ${opp.deadline}` },
                      ].map((info, i) => (
                        <div key={i} style={{ fontSize: "0.75rem", color: "hsl(var(--muted-foreground))", display: "flex", gap: "5px", alignItems: "center" }}>
                          <span>{info.icon}</span> {info.text}
                        </div>
                      ))}
                    </div>

                    <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "16px" }}>
                      {(opp.skills || []).map(skill => (
                        <span key={skill} className="badge badge-secondary" style={{ fontSize: "0.68rem" }}>{skill}</span>
                      ))}
                    </div>

                    <button
                      className={`btn btn-sm ${isApplied ? "btn-secondary" : "btn-default"}`}
                      style={{ width: "100%", marginTop: "auto" }}
                      onClick={() => !isApplied && handleApply(opp.id)}
                      disabled={isApplied}
                    >
                      {isApplied ? "✓ Applied" : "Apply Now"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <div style={{ textAlign: "center", padding: "80px", color: "hsl(var(--muted-foreground))" }}>
            <div style={{ fontSize: "3rem", marginBottom: "16px" }}>🔍</div>
            <h3 style={{ fontWeight: 600, fontSize: "1.25rem", marginBottom: "4px" }}>No opportunities found</h3>
            <p>Try a different filter</p>
          </div>
        )}
      </div>

      {/* Post Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" style={{ maxWidth: "520px" }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Post an Opportunity</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowModal(false)}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
            <div className="modal-body">
              <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                  <div>
                    <label className="form-label">Job Title *</label>
                    <input className="form-input" placeholder="e.g. Frontend Intern" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
                  </div>
                  <div>
                    <label className="form-label">Company *</label>
                    <input className="form-input" placeholder="e.g. TechCorp" value={form.company} onChange={e => setForm(f => ({ ...f, company: e.target.value }))} />
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                  <div>
                    <label className="form-label">Type</label>
                    <select className="form-select" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                      {TYPES.filter(t => t !== "All").map(t => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="form-label">Location</label>
                    <input className="form-input" placeholder="e.g. Remote" value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} />
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                  <div>
                    <label className="form-label">Stipend / CTC</label>
                    <input className="form-input" placeholder="e.g. ₹20,000/mo" value={form.stipend} onChange={e => setForm(f => ({ ...f, stipend: e.target.value }))} />
                  </div>
                  <div>
                    <label className="form-label">Duration</label>
                    <input className="form-input" placeholder="e.g. 3 months" value={form.duration} onChange={e => setForm(f => ({ ...f, duration: e.target.value }))} />
                  </div>
                </div>
                <div>
                  <label className="form-label">Skills (comma-separated)</label>
                  <input className="form-input" placeholder="e.g. React, JavaScript, CSS" value={form.skills} onChange={e => setForm(f => ({ ...f, skills: e.target.value }))} />
                </div>
                <div>
                  <label className="form-label">Description</label>
                  <textarea className="form-input" rows={3} placeholder="Brief job description..." value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} style={{ resize: "vertical" }} />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-default" onClick={postOpp} disabled={saving}>{saving ? "Posting..." : "Post Opportunity"}</button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
