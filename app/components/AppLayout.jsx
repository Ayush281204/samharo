"use client";
import Sidebar from "./Sidebar";
import { useSession } from "next-auth/react";

export default function AppLayout({ children, title }) {
  const { data: session } = useSession();
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "short", month: "short", day: "numeric",
  });

  const userName = session?.user?.name || "Student";
  const initials = userName.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase();

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-area">
        {/* Top header */}
        <header className="topbar">
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
              <span style={{ fontSize: "0.875rem", fontWeight: 500, color: "hsl(var(--muted-foreground))" }}>{today}</span>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            {/* Notification bell */}
            <button
              style={{
                width: "36px", height: "36px", borderRadius: "8px",
                border: "1px solid hsl(var(--border))",
                background: "transparent", cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "hsl(var(--muted-foreground))", transition: "all 0.15s",
              }}
              onMouseEnter={e => e.currentTarget.style.background = "hsl(var(--accent))"}
              onMouseLeave={e => e.currentTarget.style.background = "transparent"}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>
              </svg>
            </button>
            {/* User avatar */}
            <div
              title={userName}
              style={{
                width: "34px", height: "34px", borderRadius: "50%",
                background: "hsl(var(--primary))",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "white", fontWeight: 700, fontSize: "0.75rem",
                cursor: "pointer",
              }}
            >
              {initials}
            </div>
          </div>
        </header>

        {/* Scrollable page area */}
        <div className="page-scroll">
          {children}
        </div>
      </div>
    </div>
  );
}
