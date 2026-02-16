import { useEffect, useMemo, useRef, useState } from "react";
import "boxicons/css/boxicons.min.css";

export default function AiMentor() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hi! I’m your AI Mentor. Tell me what you’re learning (DSA / C++ / MERN / DBMS / OS) and your current level. I’ll make a plan and help you daily.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  // personalization (optional but useful)
  const [profile, setProfile] = useState({
    level: "Beginner",
    goal: "Placements in 8 months",
    language: "Hinglish",
    focus: "DSA + MERN",
  });

  const listRef = useRef(null);
  const abortRef = useRef(null);

  const quickPrompts = useMemo(
    () => [
      "Make me a 7-day DSA plan in C++",
      "Explain time complexity with examples",
      "Give me 10 beginner C++ questions",
      "Help me debug my code",
      "What should I learn today (3 hours)?",
      "Take a quick quiz on loops",
    ],
    []
  );

  useEffect(() => {
    // auto scroll to bottom
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const sendMessage = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: trimmed }]);
    setInput("");
    setLoading(true);

    try {
      // cancel previous request if any
      abortRef.current?.abort?.();
      abortRef.current = new AbortController();

      const res = await fetch("/api/mentor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: abortRef.current.signal,
        body: JSON.stringify({
          message: trimmed,
          profile,
          context: { product: "CodeNest", mode: "mentor" },
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(errText || "Failed to get response from mentor");
      }

      const data = await res.json();
      const reply =
        data?.reply ||
        "I didn’t get a proper reply. Please try again or check backend logs.";

      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch (e) {
      // if aborted, do nothing
      if (e?.name === "AbortError") return;

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "⚠️ Mentor backend not reachable. Fix: start backend + ensure proxy to port (e.g. 5000).",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  const resetChat = () => {
    abortRef.current?.abort?.();
    setLoading(false);
    setMessages([
      {
        role: "assistant",
        content:
          "Chat reset ✅ Tell me your current topic and level, I’ll guide you.",
      },
    ]);
  };

  return (
    <div style={styles.page}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.titleRow}>
          <div style={styles.badge}>
            <i className="bx bx-bot" />
          </div>
          <div>
            <div style={styles.h1}>AI Mentor</div>
            <div style={styles.sub}>
              Personalized guidance, daily plans, doubts, quizzes — all in one
              chat.
            </div>
          </div>
        </div>

        <div style={styles.actions}>
          <button onClick={resetChat} style={styles.btnGhost} type="button">
            <i className="bx bx-refresh" /> Reset
          </button>
        </div>
      </div>

      <div style={styles.grid}>
        {/* Left: Profile / Settings */}
        <div style={styles.card}>
          <div style={styles.cardTitle}>
            <i className="bx bx-user-voice" /> Mentor Settings
          </div>

          <label style={styles.label}>Level</label>
          <select
            value={profile.level}
            onChange={(e) => setProfile((p) => ({ ...p, level: e.target.value }))}
            style={styles.select}
          >
            <option>Beginner</option>
            <option>Intermediate</option>
            <option>Advanced</option>
          </select>

          <label style={styles.label}>Goal</label>
          <input
            value={profile.goal}
            onChange={(e) => setProfile((p) => ({ ...p, goal: e.target.value }))}
            style={styles.input}
            placeholder="e.g., crack internships / placements"
          />

          <label style={styles.label}>Focus</label>
          <input
            value={profile.focus}
            onChange={(e) => setProfile((p) => ({ ...p, focus: e.target.value }))}
            style={styles.input}
            placeholder="e.g., DSA + MERN"
          />

          <label style={styles.label}>Language</label>
          <select
            value={profile.language}
            onChange={(e) =>
              setProfile((p) => ({ ...p, language: e.target.value }))
            }
            style={styles.select}
          >
            <option>English</option>
            <option>Hinglish</option>
            <option>Hindi</option>
          </select>

          <div style={styles.tip}>
            Tip: The mentor uses this to tailor explanations, pace & tasks.
          </div>
        </div>

        {/* Right: Chat */}
        <div style={{ ...styles.card, padding: 0, overflow: "hidden" }}>
          <div style={styles.chatTop}>
            <div style={styles.chatTopLeft}>
              <span style={styles.dot} />
              <span style={styles.online}>Online</span>
              <span style={styles.mini}>
                • {profile.level} • {profile.focus}
              </span>
            </div>
          </div>

          <div ref={listRef} style={styles.chatBody}>
            {messages.map((m, idx) => (
              <div
                key={idx}
                style={{
                  ...styles.bubbleRow,
                  justifyContent: m.role === "user" ? "flex-end" : "flex-start",
                }}
              >
                <div
                  style={{
                    ...styles.bubble,
                    ...(m.role === "user" ? styles.userBubble : styles.aiBubble),
                  }}
                >
                  {m.content}
                </div>
              </div>
            ))}

            {loading && (
              <div style={{ ...styles.bubbleRow, justifyContent: "flex-start" }}>
                <div style={{ ...styles.bubble, ...styles.aiBubble }}>
                  <TypingDots />
                </div>
              </div>
            )}
          </div>

          {/* Quick prompts */}
          <div style={styles.chips}>
            {quickPrompts.map((p) => (
              <button
                key={p}
                type="button"
                style={styles.chip}
                onClick={() => sendMessage(p)}
                disabled={loading}
                title={p}
              >
                {p}
              </button>
            ))}
          </div>

          {/* Input */}
          <form onSubmit={onSubmit} style={styles.chatInputBar}>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              style={styles.chatInput}
              placeholder="Ask anything… (e.g., ‘Explain pointers like I’m 10’)"
              disabled={loading}
            />
            <button style={styles.sendBtn} disabled={loading} type="submit">
              <i className="bx bx-send" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function TypingDots() {
  return (
    <span style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
      <span style={dotAnim(0)} />
      <span style={dotAnim(120)} />
      <span style={dotAnim(240)} />
    </span>
  );
}

const dotAnim = (delay) => ({
  width: 7,
  height: 7,
  borderRadius: 999,
  background: "rgba(255,255,255,0.8)",
  display: "inline-block",
  animation: `pulse 0.9s ease-in-out ${delay}ms infinite`,
});

const styles = {
  page: {
    padding: "24px",
    color: "var(--text, #fff)",
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
    marginBottom: 18,
  },
  titleRow: { display: "flex", alignItems: "center", gap: 14 },
  badge: {
    width: 42,
    height: 42,
    borderRadius: 12,
    display: "grid",
    placeItems: "center",
    background: "rgba(203,166,247,0.18)",
    border: "1px solid rgba(203,166,247,0.22)",
    fontSize: 22,
  },
  h1: { fontSize: 22, fontWeight: 800, letterSpacing: 0.2 },
  sub: { opacity: 0.8, fontSize: 13, marginTop: 2 },
  actions: { display: "flex", gap: 10 },
  btnGhost: {
    cursor: "pointer",
    borderRadius: 12,
    padding: "10px 12px",
    border: "1px solid rgba(255,255,255,0.14)",
    background: "rgba(255,255,255,0.06)",
    color: "inherit",
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "340px 1fr",
    gap: 16,
  },
  card: {
    borderRadius: 18,
    padding: 16,
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.12)",
    backdropFilter: "blur(10px)",
  },
  cardTitle: {
    fontWeight: 800,
    marginBottom: 14,
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  label: { fontSize: 12, opacity: 0.8, marginTop: 10, marginBottom: 6 },
  input: {
    width: "100%",
    padding: "10px 12px",
    borderRadius: 12,
    border: "1px solid rgba(255,255,255,0.14)",
    background: "rgba(0,0,0,0.15)",
    color: "inherit",
    outline: "none",
  },
  select: {
    width: "100%",
    padding: "10px 12px",
    borderRadius: 12,
    border: "1px solid rgba(255,255,255,0.14)",
    background: "rgba(0,0,0,0.15)",
    color: "inherit",
    outline: "none",
  },
  tip: {
    marginTop: 12,
    fontSize: 12,
    opacity: 0.75,
    lineHeight: 1.4,
  },

  chatTop: {
    padding: "12px 14px",
    borderBottom: "1px solid rgba(255,255,255,0.10)",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  chatTopLeft: { display: "flex", alignItems: "center", gap: 10 },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 99,
    background: "#36d399",
    boxShadow: "0 0 0 6px rgba(54,211,153,0.12)",
  },
  online: { fontWeight: 800, fontSize: 13 },
  mini: { fontSize: 12, opacity: 0.7 },

  chatBody: {
    height: "58vh",
    overflow: "auto",
    padding: 14,
    scrollBehavior: "smooth",
  },
  bubbleRow: { display: "flex", marginBottom: 10 },
  bubble: {
    maxWidth: "78%",
    padding: "10px 12px",
    borderRadius: 14,
    fontSize: 13.5,
    lineHeight: 1.45,
    whiteSpace: "pre-wrap",
    border: "1px solid rgba(255,255,255,0.10)",
  },
  userBubble: {
    background: "rgba(203,166,247,0.22)",
    borderColor: "rgba(203,166,247,0.22)",
  },
  aiBubble: {
    background: "rgba(255,255,255,0.07)",
  },

  chips: {
    padding: "10px 12px",
    display: "flex",
    gap: 10,
    flexWrap: "wrap",
    borderTop: "1px solid rgba(255,255,255,0.10)",
    borderBottom: "1px solid rgba(255,255,255,0.10)",
    background: "rgba(0,0,0,0.12)",
  },
  chip: {
    cursor: "pointer",
    borderRadius: 999,
    padding: "8px 10px",
    border: "1px solid rgba(255,255,255,0.12)",
    background: "rgba(255,255,255,0.06)",
    color: "inherit",
    fontSize: 12,
    maxWidth: 240,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },

  chatInputBar: {
    display: "flex",
    gap: 10,
    padding: 12,
    background: "rgba(0,0,0,0.12)",
  },
  chatInput: {
    flex: 1,
    padding: "12px 12px",
    borderRadius: 14,
    border: "1px solid rgba(255,255,255,0.14)",
    background: "rgba(0,0,0,0.18)",
    color: "inherit",
    outline: "none",
    fontSize: 13.5,
  },
  sendBtn: {
    width: 46,
    borderRadius: 14,
    border: "1px solid rgba(203,166,247,0.35)",
    background: "rgba(203,166,247,0.22)",
    color: "inherit",
    cursor: "pointer",
    display: "grid",
    placeItems: "center",
    fontSize: 18,
  },
};

// Add keyframes once globally in your app (or in CSS)
if (typeof document !== "undefined" && !document.getElementById("mentor-keyframes")) {
  const style = document.createElement("style");
  style.id = "mentor-keyframes";
  style.innerHTML = `
    @keyframes pulse { 
      0%, 100% { transform: translateY(0); opacity: 0.6; } 
      50% { transform: translateY(-3px); opacity: 1; } 
    }
  `;
  document.head.appendChild(style);
}
