"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await signIn("credentials", {
      email: form.email,
      password: form.password,
      redirect: false,
    });

    setLoading(false);
    if (res?.error) {
      setError("Invalid email or password. Try demo@samharoh.com / demo123");
    } else {
      router.push("/");
    }
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      background: "hsl(var(--background))",
      backgroundImage: "radial-gradient(ellipse at 20% 50%, hsl(var(--primary) / 0.07) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, hsl(243 75% 75% / 0.05) 0%, transparent 60%)",
    }}>
      <div style={{ width: "100%", maxWidth: "420px", padding: "24px" }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: "40px" }}>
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
            Welcome back
          </h1>
          <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "0.9rem" }}>
            Sign in to your Samharoh account
          </p>
        </div>

        {/* Card */}
        <div className="card" style={{ padding: "32px" }}>
          {/* Demo hint */}
          <div style={{
            padding: "12px 16px", borderRadius: "10px", marginBottom: "24px",
            background: "hsl(var(--primary) / 0.06)",
            border: "1px solid hsl(var(--primary) / 0.15)",
          }}>
            <p style={{ fontSize: "0.8rem", color: "hsl(var(--primary))", fontWeight: 500 }}>
              🎓 Demo account: <strong>demo@samharoh.com</strong> / <strong>demo123</strong>
            </p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div className="form-group">
              <label className="form-label">Email address</label>
              <input
                id="login-email"
                className="form-input"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                required
                autoFocus
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                id="login-password"
                className="form-input"
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                required
              />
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
              id="login-submit"
              type="submit"
              className="btn btn-default btn-lg"
              style={{ width: "100%", marginTop: "4px" }}
              disabled={loading}
            >
              {loading ? (
                <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <SpinnerIcon /> Signing in...
                </span>
              ) : "Sign In"}
            </button>
          </form>

          <p style={{ textAlign: "center", marginTop: "20px", fontSize: "0.875rem", color: "hsl(var(--muted-foreground))" }}>
            Don&apos;t have an account?{" "}
            <Link href="/register" style={{ color: "hsl(var(--primary))", fontWeight: 600, textDecoration: "none" }}>
              Create one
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
