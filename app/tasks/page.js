"use client";
import { useState, useEffect } from "react";
import AppLayout from "../components/AppLayout";
import Toast from "../components/Toast";

const priorityOrder = { high: 0, medium: 1, low: 2 };

export default function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [toast, setToast] = useState(null);
  const [form, setForm] = useState({ title: "", subject: "", due: "", priority: "medium", description: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/tasks").then(r => r.json()).then(data => {
      setTasks(Array.isArray(data) ? data : []);
      setLoading(false);
    });
  }, []);

  const pending = tasks.filter(t => t.status === "pending").sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
  const completed = tasks.filter(t => t.status === "completed");

  const openAdd = () => {
    setEditTask(null);
    setForm({ title: "", subject: "", due: "", priority: "medium", description: "" });
    setShowModal(true);
  };

  const openEdit = (task) => {
    setEditTask(task);
    setForm({ title: task.title, subject: task.subject, due: task.due, priority: task.priority, description: task.description });
    setShowModal(true);
  };

  const saveTask = async () => {
    if (!form.title.trim()) return;
    setSaving(true);

    if (editTask) {
      const res = await fetch(`/api/tasks/${editTask.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const updated = await res.json();
      setTasks(prev => prev.map(t => t.id === editTask.id ? updated : t));
      setToast({ message: "Task updated", type: "success" });
    } else {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const created = await res.json();
      setTasks(prev => [...prev, created]);
      setToast({ message: "Task added", type: "success" });
    }

    setSaving(false);
    setShowModal(false);
  };

  const deleteTask = async (id) => {
    await fetch(`/api/tasks/${id}`, { method: "DELETE" });
    setTasks(prev => prev.filter(t => t.id !== id));
    setToast({ message: "Task deleted", type: "success" });
  };

  const toggleComplete = async (task) => {
    const newStatus = task.status === "completed" ? "pending" : "completed";
    const res = await fetch(`/api/tasks/${task.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    const updated = await res.json();
    setTasks(prev => prev.map(t => t.id === task.id ? updated : t));
  };

  const TaskCard = ({ task }) => (
    <div style={{
      display: "flex", alignItems: "flex-start", gap: "12px",
      padding: "14px 16px", borderRadius: "10px",
      background: task.status === "completed" ? "hsl(var(--muted) / 0.3)" : "hsl(var(--card))",
      border: "1px solid hsl(var(--border))",
      opacity: task.status === "completed" ? 0.75 : 1,
      transition: "all 0.15s",
    }}
      onMouseEnter={e => e.currentTarget.style.borderColor = "hsl(var(--primary) / 0.5)"}
      onMouseLeave={e => e.currentTarget.style.borderColor = "hsl(var(--border))"}
    >
      <button
        onClick={() => toggleComplete(task)}
        style={{
          width: "20px", height: "20px", borderRadius: "6px", flexShrink: 0,
          border: `2px solid ${task.status === "completed" ? "#10b981" : "hsl(var(--border))"}`,
          background: task.status === "completed" ? "#10b981" : "transparent",
          cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
          color: "white", fontSize: "0.7rem", marginTop: "2px",
        }}
      >
        {task.status === "completed" && "✓"}
      </button>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontWeight: 600, fontSize: "0.9rem",
          textDecoration: task.status === "completed" ? "line-through" : "none",
          color: task.status === "completed" ? "hsl(var(--muted-foreground))" : "hsl(var(--foreground))",
        }}>
          {task.title}
        </div>
        {task.description && (
          <div style={{ fontSize: "0.78rem", color: "hsl(var(--muted-foreground))", marginTop: "3px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {task.description}
          </div>
        )}
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "6px", flexWrap: "wrap" }}>
          {task.subject && <span className="badge badge-secondary" style={{ fontSize: "0.68rem" }}>{task.subject}</span>}
          {task.due && <span style={{ fontSize: "0.72rem", color: "hsl(var(--muted-foreground))" }}>Due: {task.due}</span>}
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
        <span className={`badge ${task.priority === "high" ? "badge-danger" : task.priority === "medium" ? "badge-warning" : "badge-success"}`} style={{ textTransform: "capitalize" }}>
          {task.priority}
        </span>
        <button className="btn btn-ghost btn-icon" style={{ width: "30px", height: "30px", borderRadius: "7px" }} onClick={() => openEdit(task)} title="Edit">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
        </button>
        <button className="btn btn-ghost btn-icon" style={{ width: "30px", height: "30px", borderRadius: "7px", color: "hsl(var(--destructive))" }} onClick={() => deleteTask(task.id)} title="Delete">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
        </button>
      </div>
    </div>
  );

  return (
    <AppLayout title="Tasks">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div style={{ padding: "24px 32px 40px", maxWidth: "1600px", margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "28px" }}>
          <div>
            <h1 style={{ fontSize: "1.75rem", fontWeight: 800, fontFamily: "var(--font-display)", color: "hsl(var(--foreground))", marginBottom: "4px" }}>Task Board</h1>
            <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "0.9rem" }}>
              {loading ? "Loading..." : `${pending.length} pending · ${completed.length} completed`}
            </p>
          </div>
          <button className="btn btn-default" onClick={openAdd}>
            + Add Task
          </button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
          {/* Pending */}
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px" }}>
              <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "hsl(var(--foreground))" }}>Pending Tasks</h2>
              <span className="badge badge-warning">{pending.length}</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {loading ? (
                <div style={{ padding: "32px", textAlign: "center", color: "hsl(var(--muted-foreground))" }}>Loading...</div>
              ) : pending.length === 0 ? (
                <div style={{ padding: "40px", textAlign: "center", background: "hsl(var(--muted) / 0.3)", borderRadius: "12px", border: "1px dashed hsl(var(--border))" }}>
                  <div style={{ fontSize: "2rem", marginBottom: "8px" }}>🎉</div>
                  <h3 style={{ fontWeight: 600, color: "hsl(var(--foreground))" }}>All caught up!</h3>
                  <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "0.875rem" }}>No pending tasks</p>
                </div>
              ) : pending.map(t => <TaskCard key={t.id} task={t} />)}
            </div>
          </div>

          {/* Right column: High priority + Completed */}
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px" }}>
              <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "hsl(var(--foreground))" }}>High Priority</h2>
              <span className="badge badge-danger">{pending.filter(t => t.priority === "high").length}</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "24px" }}>
              {pending.filter(t => t.priority === "high").length === 0 ? (
                <div style={{ padding: "20px", background: "hsl(145 60% 97%)", borderRadius: "12px", border: "1px solid hsl(145 60% 88%)", textAlign: "center" }}>
                  <div style={{ fontSize: "1.5rem", marginBottom: "6px" }}>✅</div>
                  <p style={{ fontSize: "0.85rem", color: "hsl(145 60% 30%)" }}>No high priority tasks!</p>
                </div>
              ) : pending.filter(t => t.priority === "high").map(t => <TaskCard key={t.id} task={t} />)}
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px" }}>
              <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "hsl(var(--foreground))" }}>Completed</h2>
              <span className="badge badge-success">{completed.length}</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {completed.map(t => <TaskCard key={t.id} task={t} />)}
            </div>
          </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{editTask ? "Edit Task" : "Create New Task"}</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowModal(false)}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
            <div className="modal-body">
              <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                <div>
                  <label className="form-label">Task Title *</label>
                  <input className="form-input" placeholder="e.g. Complete Assignment 3" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                  <div>
                    <label className="form-label">Subject</label>
                    <input className="form-input" placeholder="e.g. Data Structures" value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} />
                  </div>
                  <div>
                    <label className="form-label">Priority</label>
                    <select className="form-select" value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}>
                      <option value="high">High</option>
                      <option value="medium">Medium</option>
                      <option value="low">Low</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="form-label">Due Date</label>
                  <input type="date" className="form-input" value={form.due} onChange={e => setForm(f => ({ ...f, due: e.target.value }))} />
                </div>
                <div>
                  <label className="form-label">Description</label>
                  <textarea className="form-input" rows={3} placeholder="Brief description..." value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} style={{ resize: "vertical" }} />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-default" onClick={saveTask} disabled={saving}>
                {saving ? "Saving..." : "Save Task"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
