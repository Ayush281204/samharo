"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirm) {
      setError("Passwords do not match");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setLoading(true);

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: form.name, email: form.email, password: form.password }),
    });

    const data = await res.json();
    if (!res.ok) {
      setLoading(false);
      setError(data.error || "Registration failed");
      return;
    }

    // Auto sign in
    const signInRes = await signIn("credentials", {
      email: form.email,
      password: form.password,
      redirect: false,
    });

    setLoading(false);
    if (signInRes?.error) {
      router.push("/login");
    } else {
      router.push("/");
    }
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      background: "hsl(var(--background))",
      backgroundImage: "radial-gradient(ellipse at 80% 50%, hsl(var(--primary) / 0.07) 0%, transparent 60%), radial-gradient(ellipse at 20% 80%, hsl(243 75% 75% / 0.05) 0%, transparent 60%)",
    }}>
      <div style={{ width: "100%", maxWidth: "440px", padding: "24px" }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: "36px" }}>
          <div style={{
            width: "56px", height: "56px", borderRadius: "16px",
            background: "hsl(var(--primary))",
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 16px",
            boxShadow: "0 8px 24px hsl(var(--primary) / 0.35)",
            fontSize: "1.5rem", fontWeight: 800, color: "white",
            fontFamily: "var(--font-display)",
          }}>S</div>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 800, fontFamily: "var(--font-display)", color: "hsl(var(--foreground))", marginBottom: "6px" }}>
            Create account
          </h1>
          <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "0.9rem" }}>
            Join Samharoh — your student synergy hub
          </p>
        </div>

        <div className="card" style={{ padding: "32px" }}>
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                id="reg-name"
                className="form-input"
                type="text"
                placeholder="John Doe"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                required
                autoFocus
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email address</label>
              <input
                id="reg-email"
                className="form-input"
                type="email"
                placeholder="you@college.edu"
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                required
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <div className="form-group">
                <label className="form-label">Password</label>
                <input
                  id="reg-password"
                  className="form-input"
                  type="password"
                  placeholder="Min 6 chars"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Confirm</label>
                <input
                  id="reg-confirm"
                  className="form-input"
                  type="password"
                  placeholder="Repeat password"
                  value={form.confirm}
                  onChange={e => setForm(f => ({ ...f, confirm: e.target.value }))}
                  required
                />
              </div>
            </div>

            {error && (
              <div style={{
                padding: "10px 14px", borderRadius: "8px",
                background: "hsl(var(--destructive) / 0.08)",
                border: "1px solid hsl(var(--destructive) / 0.2)",
                color: "hsl(var(--destructive))", fontSize: "0.85rem",
              }}>
                {error}
              </div>
            )}

            <button
              id="reg-submit"
              type="submit"
              className="btn btn-default btn-lg"
              style={{ width: "100%", marginTop: "4px" }}
              disabled={loading}
            >
              {loading ? (
                <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <SpinnerIcon /> Creating account...
                </span>
              ) : "Create Account"}
            </button>
          </form>

          <p style={{ textAlign: "center", marginTop: "20px", fontSize: "0.875rem", color: "hsl(var(--muted-foreground))" }}>
            Already have an account?{" "}
            <Link href="/login" style={{ color: "hsl(var(--primary))", fontWeight: 600, textDecoration: "none" }}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

function SpinnerIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: "spin 1s linear infinite" }}>
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </svg>
  );
}
