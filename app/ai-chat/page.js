"use client";
import { useState, useRef, useEffect } from "react";
import AppLayout from "../components/AppLayout";

const SUGGESTIONS = [
  "How do I prepare for coding interviews?",
  "Explain Big O notation simply",
  "Tips for managing study time",
  "How to write a strong resume?",
  "What are the best internship platforms in India?",
];

const initialMessages = [
  {
    role: "ai",
    content: "Hi there! 👋 I'm Samharoh AI, your intelligent study assistant powered by Google Gemini. I can help you with academic questions, career advice, time management tips, interview prep, and more. What would you like to know today?",
    time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  },
];

export default function AIChatPage() {
  const [messages, setMessages] = useState(initialMessages);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const sendMessage = async (text) => {
    const msg = text || input.trim();
    if (!msg || isTyping) return;
    setInput("");
    setError("");

    const userMsg = {
      role: "user", content: msg,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setIsTyping(true);

    try {
      const res = await fetch("/api/ai-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: msg,
          history: messages, // pass conversation history for multi-turn
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to get AI response");
        setIsTyping(false);
        return;
      }

      const aiMsg = {
        role: "ai",
        content: data.content,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setIsTyping(false);
    }
  };

  const resetChat = () => {
    setMessages(initialMessages);
    setInput("");
    setIsTyping(false);
    setError("");
  };

  const formatContent = (text) => {
    return text.split("\n").map((line, i) => {
      const bold = line.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
      return <p key={i} style={{ margin: "2px 0", lineHeight: "1.6" }} dangerouslySetInnerHTML={{ __html: bold }} />;
    });
  };

  return (
    <AppLayout title="AI Assistant">
      <div style={{ padding: "24px 32px 40px", maxWidth: "900px", margin: "0 auto", display: "flex", flexDirection: "column", height: "calc(100vh - 64px)", boxSizing: "border-box" }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px", flexShrink: 0 }}>
          <div>
            <h1 style={{ fontSize: "1.75rem", fontWeight: 800, fontFamily: "var(--font-display)", color: "hsl(var(--foreground))", marginBottom: "4px" }}>AI Companion</h1>
            <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "0.9rem" }}>
              Powered by Google Gemini — ask anything about studies, career, or campus life!
            </p>
          </div>
          <button className="btn btn-outline btn-sm" onClick={resetChat}>🔄 Reset Chat</button>
        </div>

        {/* Suggestions */}
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "16px", flexShrink: 0 }}>
          {SUGGESTIONS.map(s => (
            <button key={s} onClick={() => sendMessage(s)} className="btn btn-sm btn-outline" style={{ fontSize: "0.78rem" }} disabled={isTyping}>
              {s}
            </button>
          ))}
        </div>

        {/* Chat window */}
        <div className="card" style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", minHeight: 0 }}>
          {/* Messages */}
          <div style={{ flex: 1, overflowY: "auto", padding: "20px", display: "flex", flexDirection: "column", gap: "16px" }}>
            {messages.map((msg, i) => (
              <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: msg.role === "user" ? "flex-end" : "flex-start", gap: "4px" }}>
                {msg.role === "ai" && (
                  <div style={{ display: "flex", alignItems: "center", gap: "6px", paddingLeft: "4px" }}>
                    <div style={{
                      width: "26px", height: "26px", borderRadius: "8px",
                      background: "linear-gradient(135deg, hsl(var(--primary)), hsl(263 70% 65%))",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: "0.75rem",
                    }}>🤖</div>
                    <span style={{ fontSize: "0.72rem", fontWeight: 600, color: "hsl(var(--primary))" }}>Samharoh AI</span>
                  </div>
                )}
                <div style={{
                  maxWidth: "80%",
                  padding: "12px 16px",
                  borderRadius: msg.role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                  background: msg.role === "user" ? "hsl(var(--primary))" : "hsl(var(--muted))",
                  color: msg.role === "user" ? "hsl(var(--primary-foreground))" : "hsl(var(--foreground))",
                  fontSize: "0.875rem",
                }}>
                  {formatContent(msg.content)}
                </div>
                <span style={{ fontSize: "0.65rem", color: "hsl(var(--muted-foreground))", padding: "0 6px" }}>{msg.time}</span>
              </div>
            ))}

            {isTyping && (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "4px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "6px", paddingLeft: "4px" }}>
                  <div style={{ width: "26px", height: "26px", borderRadius: "8px", background: "linear-gradient(135deg, hsl(var(--primary)), hsl(263 70% 65%))", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.75rem" }}>🤖</div>
                  <span style={{ fontSize: "0.72rem", fontWeight: 600, color: "hsl(var(--primary))" }}>Samharoh AI</span>
                </div>
                <div style={{ padding: "14px 18px", borderRadius: "18px 18px 18px 4px", background: "hsl(var(--muted))", display: "flex", gap: "5px", alignItems: "center" }}>
                  {[0, 1, 2].map(i => (
                    <div key={i} style={{ width: "7px", height: "7px", borderRadius: "50%", background: "hsl(var(--muted-foreground))", animation: "bounce 1.2s infinite", animationDelay: `${i * 0.15}s` }} />
                  ))}
                </div>
              </div>
            )}

            {error && (
              <div style={{ padding: "12px 16px", borderRadius: "10px", background: "hsl(var(--destructive) / 0.08)", border: "1px solid hsl(var(--destructive) / 0.2)", color: "hsl(var(--destructive))", fontSize: "0.85rem" }}>
                ⚠️ {error}
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input area */}
          <div style={{ padding: "16px 20px", borderTop: "1px solid hsl(var(--border) / 0.5)", display: "flex", gap: "12px", alignItems: "flex-end", flexShrink: 0 }}>
            <input
              className="form-input"
              style={{ flex: 1 }}
              placeholder="Ask AI anything about studies, career, coding..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && !e.shiftKey && sendMessage()}
              disabled={isTyping}
            />
            <button
              className="btn btn-default"
              onClick={() => sendMessage()}
              disabled={isTyping || !input.trim()}
              style={{ flexShrink: 0 }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
              Send
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes bounce {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-6px); }
        }
      `}</style>
    </AppLayout>
  );
}
