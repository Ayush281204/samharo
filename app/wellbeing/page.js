"use client";
import { useState, useRef, useEffect } from "react";
import AppLayout from "../components/AppLayout";

const TOPICS = [
  { icon: "😰", label: "Stress & Anxiety" },
  { icon: "📚", label: "Academic Pressure" },
  { icon: "😴", label: "Sleep Issues" },
  { icon: "👥", label: "Social Difficulties" },
  { icon: "💔", label: "Personal Challenges" },
  { icon: "🎯", label: "Motivation" },
];

const RESOURCES = [
  { title: "Breathing Exercise", desc: "4-7-8 technique for instant calm", icon: "🌬️", color: "#06b6d4", link: "#" },
  { title: "Campus Counselor", desc: "Book a free session today", icon: "🧠", color: "#8b5cf6", link: "#" },
  { title: "Mindfulness App", desc: "10 min daily meditation guide", icon: "🧘", color: "#10b981", link: "#" },
  { title: "Crisis Helpline", desc: "iCall: 9152987821 (Mon–Sat)", icon: "📞", color: "#ef4444", link: "tel:9152987821" },
];

const initialWellbeingMessages = [
  {
    role: "support",
    content: "Hello, I'm here for you 💚 This is a safe, judgment-free space. How are you feeling today? You can share anything that's on your mind.",
    time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  },
];

const WELLBEING_RESPONSES = {
  "stress": "I hear you – stress is very real and valid. Here are some things that may help:\n\n🌬️ **Box breathing** – 4 counts in, hold 4, out 4, hold 4. Repeat 3 times\n🚶 **Short walk** – Even 10 minutes outside resets your mind\n📝 **Brain dump** – Write every worry on paper to externalise it\n💬 **Talk to someone** – A friend, counsellor, or even me!\n\nWould you like to explore any of these techniques further?",
  "anxious": "Anxiety can feel overwhelming, but you're not alone. First – take a slow, deep breath with me 🌬️\n\nWhat's making you feel anxious right now? Sometimes naming the source helps reduce its power. I'm here to listen without judgment. 💚",
  "sleep": "Poor sleep affects everything – mood, focus, memory. Here's a gentle routine:\n\n🌙 **Same bedtime** every night (even weekends)\n📱 **No screens** 1 hour before bed – try reading instead\n🍵 **Herbal tea** (chamomile, lavender)\n🌡️ **Cool room** – 65-68°F is ideal for sleep\n📓 **Journal** – Write 3 good things from the day\n\nWhat time are you usually trying to sleep?",
  "motivation": "It's okay to feel unmotivated sometimes – it's human! Let's rekindle that spark:\n\n🎯 **Set tiny goals** – Just 'open the textbook' counts!\n🏆 **Celebrate small wins** – Every completed task matters\n🎵 **Study playlist** – Music can shift your mood\n👥 **Study buddy** – Accountability helps\n🔮 **Remember your why** – What's your bigger goal?\n\nTell me more – what area are you struggling with motivation in?",
  "default": "Thank you for sharing that with me 💚 Your feelings are completely valid.\n\nI want to understand better – could you tell me more about what you're experiencing? Sometimes just expressing our thoughts can bring clarity.\n\nRemember: seeking support is a sign of strength, not weakness. You're doing great by reaching out. 🌟",
};

function getWellbeingResponse(msg) {
  const lower = msg.toLowerCase();
  if (lower.includes("stress") || lower.includes("overwhelm") || lower.includes("pressure")) return WELLBEING_RESPONSES["stress"];
  if (lower.includes("anxi") || lower.includes("panic") || lower.includes("worry")) return WELLBEING_RESPONSES["anxious"];
  if (lower.includes("sleep") || lower.includes("insomnia") || lower.includes("tired")) return WELLBEING_RESPONSES["sleep"];
  if (lower.includes("motiv") || lower.includes("lazy") || lower.includes("procrastinat")) return WELLBEING_RESPONSES["motivation"];
  return WELLBEING_RESPONSES["default"];
}

export default function WellbeingPage() {
  const [messages, setMessages] = useState(initialWellbeingMessages);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [moodSelected, setMoodSelected] = useState(null);
  const bottomRef = useRef(null);

  const MOODS = [
    { emoji: "😊", label: "Good", value: 5 },
    { emoji: "😐", label: "Okay", value: 3 },
    { emoji: "😔", label: "Low", value: 2 },
    { emoji: "😰", label: "Anxious", value: 1 },
    { emoji: "😤", label: "Frustrated", value: 1 },
  ];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const sendMessage = (text) => {
    const msg = text || input.trim();
    if (!msg) return;
    setInput("");

    const userMsg = { role: "user", content: msg, time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) };
    setMessages(prev => [...prev, userMsg]);
    setIsTyping(true);

    setTimeout(() => {
      const aiMsg = {
        role: "support",
        content: getWellbeingResponse(msg),
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages(prev => [...prev, aiMsg]);
      setIsTyping(false);
    }, 1500);
  };

  const selectMood = async (mood) => {
    setMoodSelected(mood.value);
    // Save to API
    fetch("/api/wellbeing/mood", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mood: mood.value, note: mood.label }),
    }).catch(() => {});
    sendMessage(`I'm feeling ${mood.label.toLowerCase()} today ${mood.emoji}`);
  };

  const formatContent = (text) => {
    return text.split("\n").map((line, i) => {
      const bold = line.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
      return <p key={i} style={{ margin: "2px 0" }} dangerouslySetInnerHTML={{ __html: bold }} />;
    });
  };

  return (
    <AppLayout title="Wellbeing Support">
      <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: "20px", alignItems: "start" }}>
        {/* Main chat */}
        <div>
          <div style={{ marginBottom: "20px" }}>
            <h1 style={{ fontSize: "1.75rem", fontWeight: 800, marginBottom: "4px" }}>Student Support</h1>
            <p style={{ color: "hsl(var(--muted-foreground))", fontSize: "0.9rem" }}>A safe space for your mental health and wellbeing 💚</p>
          </div>

          {/* Mood check-in */}
          {!moodSelected && (
            <div className="card" style={{ marginBottom: "16px", padding: "20px" }}>
              <h3 style={{ fontSize: "0.95rem", fontWeight: 700, marginBottom: "14px" }}>How are you feeling right now?</h3>
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                {MOODS.map(mood => (
                  <button key={mood.label} onClick={() => selectMood(mood)}
                    style={{
                      display: "flex", flexDirection: "column", alignItems: "center", gap: "4px",
                      padding: "12px 16px", borderRadius: "12px",
                      background: "hsl(var(--muted) / 0.4)", border: "1px solid hsl(var(--border))",
                      cursor: "pointer", transition: "all 0.15s", fontFamily: "inherit",
                    }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = "hsl(var(--primary))"; e.currentTarget.style.background = "hsl(var(--primary) / 0.08)"; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = "hsl(var(--border))"; e.currentTarget.style.background = "hsl(var(--muted) / 0.4)"; }}
                  >
                    <span style={{ fontSize: "1.8rem" }}>{mood.emoji}</span>
                    <span style={{ fontSize: "0.75rem", fontWeight: 600, color: "hsl(var(--muted-foreground))" }}>{mood.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Topics */}
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "14px" }}>
            {TOPICS.map(t => (
              <button key={t.label} onClick={() => sendMessage(`I need support with ${t.label}`)}
                className="btn btn-sm btn-outline" style={{ fontSize: "0.78rem" }}>
                {t.icon} {t.label}
              </button>
            ))}
          </div>

          {/* Chat */}
          <div className="card chat-container">
            <div className="chat-messages">
              {messages.map((msg, i) => (
                <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: msg.role === "user" ? "flex-end" : "flex-start", gap: "4px" }}>
                  {msg.role === "support" && (
                    <div style={{ display: "flex", alignItems: "center", gap: "6px", paddingLeft: "4px" }}>
                      <div style={{ width: "26px", height: "26px", borderRadius: "8px", background: "linear-gradient(135deg, #10b981, #06b6d4)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.75rem" }}>💚</div>
                      <span style={{ fontSize: "0.72rem", fontWeight: 600, color: "#10b981" }}>Wellbeing Support</span>
                    </div>
                  )}
                  <div className={`chat-bubble ${msg.role === "support" ? "ai" : "user"}`}
                    style={msg.role === "support" ? { borderLeft: "3px solid #10b981" } : {}}>
                    <div style={{ lineHeight: "1.6", fontSize: "0.88rem" }}>
                      {formatContent(msg.content)}
                    </div>
                  </div>
                  <span style={{ fontSize: "0.65rem", color: "hsl(var(--muted-foreground))", padding: "0 6px" }}>{msg.time}</span>
                </div>
              ))}
              {isTyping && (
                <div style={{ display: "flex", alignItems: "center", gap: "6px", paddingLeft: "4px" }}>
                  <div style={{ width: "26px", height: "26px", borderRadius: "8px", background: "linear-gradient(135deg, #10b981, #06b6d4)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.75rem" }}>💚</div>
                  <div className="chat-bubble ai" style={{ padding: "12px 16px", borderLeft: "3px solid #10b981" }}>
                    <div style={{ display: "flex", gap: "4px" }}>
                      {[0,1,2].map(i => <div key={i} style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#10b981", animation: "bounce 1.2s infinite", animationDelay: `${i*0.15}s` }} />)}
                    </div>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>
            <div className="chat-input-area">
              <input
                className="form-input" style={{ flex: 1 }}
                placeholder="Share how you're feeling..."
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && sendMessage()}
                disabled={isTyping}
              />
              <button className="btn btn-sm" style={{ background: "linear-gradient(135deg, #10b981, #06b6d4)", color: "white", border: "none" }}
                onClick={() => sendMessage()} disabled={isTyping || !input.trim()}>
                Send
              </button>
            </div>
          </div>
        </div>

        {/* Sidebar resources */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div className="card" style={{ padding: "20px" }}>
            <h3 style={{ fontSize: "0.95rem", fontWeight: 700, marginBottom: "14px" }}>🌱 Resources</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {RESOURCES.map(r => (
                <a key={r.title} href={r.link}
                  style={{
                    display: "flex", alignItems: "center", gap: "12px",
                    padding: "12px", borderRadius: "10px",
                    background: r.color + "0f", border: `1px solid ${r.color}22`,
                    textDecoration: "none", transition: "all 0.15s",
                  }}
                  onMouseEnter={e => e.currentTarget.style.transform = "translateX(3px)"}
                  onMouseLeave={e => e.currentTarget.style.transform = ""}
                >
                  <span style={{ fontSize: "1.5rem" }}>{r.icon}</span>
                  <div>
                    <div style={{ fontSize: "0.85rem", fontWeight: 600, color: "hsl(var(--foreground))" }}>{r.title}</div>
                    <div style={{ fontSize: "0.72rem", color: "hsl(var(--muted-foreground))" }}>{r.desc}</div>
                  </div>
                </a>
              ))}
            </div>
          </div>

          <div className="card" style={{ padding: "20px", background: "linear-gradient(135deg, #f0fdf4, #ecfdf5)", border: "1px solid rgba(16,185,129,0.2)" }}>
            <div style={{ fontSize: "1.5rem", marginBottom: "8px" }}>🌟</div>
            <h3 style={{ fontSize: "0.9rem", fontWeight: 700, marginBottom: "6px" }}>Daily Affirmation</h3>
            <p style={{ fontSize: "0.82rem", color: "hsl(var(--muted-foreground))", lineHeight: "1.5", fontStyle: "italic" }}>
              &quot;You are capable of more than you know. Every challenge you face is an opportunity to grow stronger.&quot;
            </p>
          </div>

          <div className="card" style={{ padding: "20px" }}>
            <h3 style={{ fontSize: "0.9rem", fontWeight: 700, marginBottom: "12px" }}>📊 Wellbeing Tips</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {["Sleep 7-8 hours nightly", "Exercise 30 mins daily", "Connect with 1 friend today", "Take 5 min mindful breaks", "Eat a balanced meal"].map((tip, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.8rem", color: "hsl(var(--muted-foreground))" }}>
                  <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#10b981", flexShrink: 0 }} />
                  {tip}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
