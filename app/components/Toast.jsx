"use client";
import { useEffect } from "react";

export default function Toast({ message, type = "success", onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [onClose]);

  const colors = {
    success: { bg: "hsl(145 60% 94%)", border: "hsl(145 60% 80%)", icon: "✓", iconColor: "#059669" },
    error:   { bg: "hsl(0 84% 96%)",   border: "hsl(0 84% 88%)",   icon: "✕", iconColor: "#dc2626" },
    info:    { bg: "hsl(var(--muted))", border: "hsl(var(--border))", icon: "ℹ", iconColor: "hsl(var(--primary))" },
  };
  const c = colors[type] || colors.success;

  return (
    <div style={{
      position: "fixed", bottom: "24px", right: "24px", zIndex: 9999,
      background: "hsl(var(--card))",
      border: "1px solid hsl(var(--border))",
      borderRadius: "12px", padding: "14px 18px",
      boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.06)",
      display: "flex", alignItems: "center", gap: "12px",
      minWidth: "280px", maxWidth: "380px",
      animation: "toastSlide 0.3s ease",
    }}>
      <style>{`@keyframes toastSlide { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }`}</style>
      <div style={{
        width: "28px", height: "28px", borderRadius: "50%",
        background: c.bg, border: `1px solid ${c.border}`,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: "0.75rem", fontWeight: 700, color: c.iconColor, flexShrink: 0,
      }}>
        {c.icon}
      </div>
      <span style={{ fontSize: "0.875rem", fontWeight: 500, color: "hsl(var(--foreground))", flex: 1 }}>
        {message}
      </span>
      <button onClick={onClose} style={{
        background: "none", border: "none", cursor: "pointer",
        color: "hsl(var(--muted-foreground))", padding: "2px", fontSize: "1rem", lineHeight: 1,
      }}>×</button>
    </div>
  );
}
