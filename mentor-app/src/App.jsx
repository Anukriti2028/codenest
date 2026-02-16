import { useEffect, useMemo, useRef, useState } from "react";
import "./index.css";

const LS_KEY = "codenest_mentor_chats_v1";

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function nowLabel() {
  const d = new Date();
  return d.toLocaleString();
}

function safeJsonParse(s, fallback) {
  try { return JSON.parse(s); } catch { return fallback; }
}

export default function App() {
  // ---------- sidebar ----------
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [query, setQuery] = useState("");

  // ---------- chats ----------
  const [chats, setChats] = useState(() => {
    const saved = localStorage.getItem(LS_KEY);
    const data = saved ? safeJsonParse(saved, null) : null;
    if (data?.length) return data;

    // default chat
    const firstId = uid();
    return [
      {
        id: firstId,
        title: "New chat",
        createdAt: Date.now(),
        updatedAt: Date.now(),
        messages: [
          {
            role: "assistant",
            content:
              "Hi! I’m your Study-Only AI Mentor 🤖📚\n\nAsk me about C++, DSA, MERN, DBMS, OS, CN, COA, projects, debugging, and placement prep.\n\nTip: You can upload an image (question screenshot) or share a link too.",
          },
        ],
      },
    ];
  });

  const [activeChatId, setActiveChatId] = useState(() => chats[0]?.id);
  const activeChat = useMemo(
    () => chats.find((c) => c.id === activeChatId) || chats[0],
    [chats, activeChatId]
  );

  // ---------- composer ----------
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  // attachments
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [linkText, setLinkText] = useState("");

  const listRef = useRef(null);
  const fileRef = useRef(null);

  // persist to localStorage
  useEffect(() => {
    localStorage.setItem(LS_KEY, JSON.stringify(chats));
  }, [chats]);

  // scroll to bottom
  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [activeChat?.messages?.length, loading]);

  // handle /chat/:id links
  useEffect(() => {
    const hash = window.location.hash; // e.g. #/chat/abc
    if (!hash.startsWith("#/chat/")) return;
    const id = hash.replace("#/chat/", "");
    if (!id) return;
    const exists = chats.some((c) => c.id === id);
    if (exists) setActiveChatId(id);
  }, []); // once

  const filteredChats = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return chats;
    return chats.filter((c) => (c.title || "").toLowerCase().includes(q));
  }, [chats, query]);

  function setChatTitleSmart(chatId, userText) {
    const title = userText
      .trim()
      .replace(/\s+/g, " ")
      .slice(0, 42) || "New chat";
    setChats((prev) =>
      prev.map((c) =>
        c.id === chatId && (c.title === "New chat" || !c.title)
          ? { ...c, title, updatedAt: Date.now() }
          : c
      )
    );
  }

  function newChat() {
    const id = uid();
    const chat = {
      id,
      title: "New chat",
      createdAt: Date.now(),
      updatedAt: Date.now(),
      messages: [
        {
          role: "assistant",
          content:
            "New chat started ✅\n\nAsk me a study question (C++, DSA, MERN, DBMS, OS, CN, COA).",
        },
      ],
    };
    setChats((p) => [chat, ...p]);
    setActiveChatId(id);
    window.location.hash = `#/chat/${id}`;
    setInput("");
    clearAttachments();
  }

  function deleteChat(id) {
    setChats((prev) => {
      const next = prev.filter((c) => c.id !== id);
      const fallback = next[0]?.id;
      if (activeChatId === id && fallback) setActiveChatId(fallback);
      return next.length ? next : prev;
    });
  }

  function renameChat(id) {
    const current = chats.find((c) => c.id === id);
    const name = prompt("Rename chat", current?.title || "New chat");
    if (!name) return;
    setChats((prev) =>
      prev.map((c) => (c.id === id ? { ...c, title: name, updatedAt: Date.now() } : c))
    );
  }

  async function shareChat(id) {
    const link = `${window.location.origin}${window.location.pathname}#/chat/${id}`;
    try {
      await navigator.clipboard.writeText(link);
      toast("Share link copied ✅");
    } catch {
      toast("Copy failed — manually copy from address bar.");
    }
  }

  function toast(msg) {
    // tiny toast without libs
    const el = document.createElement("div");
    el.textContent = msg;
    el.style.cssText =
      "position:fixed;bottom:18px;left:50%;transform:translateX(-50%);padding:10px 12px;border-radius:12px;background:rgba(0,0,0,0.65);color:white;border:1px solid rgba(255,255,255,0.18);z-index:9999;font-weight:700;";
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1600);
  }

  function clearAttachments() {
    setImageFile(null);
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImagePreview("");
    setLinkText("");
  }

  function onPickImage(file) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast("Please upload an image file.");
      return;
    }
    setImageFile(file);
    const url = URL.createObjectURL(file);
    setImagePreview(url);
  }

  async function send() {
    const text = input.trim();
    const hasImage = !!imageFile;
    const hasLink = !!linkText.trim();

    if ((!text && !hasImage && !hasLink) || loading) return;

    const payloadTextParts = [];
    if (text) payloadTextParts.push(text);
    if (hasLink) payloadTextParts.push(`Link: ${linkText.trim()}`);
    if (hasImage) payloadTextParts.push(`[Image attached: ${imageFile.name}]`);

    const finalText = payloadTextParts.join("\n");

    // add user message to UI (show image preview too)
    const userMsg = {
      role: "user",
      content: finalText,
      meta: {
        imagePreview: hasImage ? imagePreview : "",
        link: hasLink ? linkText.trim() : "",
      },
    };

    setChats((prev) =>
      prev.map((c) =>
        c.id === activeChat.id
          ? { ...c, updatedAt: Date.now(), messages: [...c.messages, userMsg] }
          : c
      )
    );

    setChatTitleSmart(activeChat.id, text || linkText || "New chat");
    setInput("");
    setLoading(true);

    try {
      // If you later want image understanding, you’ll need to send base64 or upload to backend.
      // For now we send only text+link. Image is UI-only unless you implement upload.
      const res = await fetch("/api/mentor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: finalText,
          profile: { app: "CodeNest Mentor", mode: "study-only" },
        }),
      });

      const raw = await res.text();
      let data;
      try { data = JSON.parse(raw); } catch { data = { reply: raw }; }
      if (!res.ok) throw new Error(data?.error || raw || "API failed");

      const reply = data?.reply || "No reply received.";
      setChats((prev) =>
        prev.map((c) =>
          c.id === activeChat.id
            ? {
                ...c,
                updatedAt: Date.now(),
                messages: [...c.messages, { role: "assistant", content: reply }],
              }
            : c
        )
      );
    } catch (e) {
      setChats((prev) =>
        prev.map((c) =>
          c.id === activeChat.id
            ? {
                ...c,
                updatedAt: Date.now(),
                messages: [
                  ...c.messages,
                  {
                    role: "assistant",
                    content:
                      "⚠️ Mentor API not working.\n\nFix:\n1) Backend running on :5000\n2) POST /api/mentor exists\n3) Vite proxy /api -> :5000\n\nError: " +
                      (e?.message || "Unknown"),
                  },
                ],
              }
            : c
        )
      );
    } finally {
      setLoading(false);
      clearAttachments();
    }
  }

  function onKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  return (
    <div className="appShell">
      {/* SIDEBAR */}
      <aside className={`sidebar ${sidebarOpen ? "open" : "closed"}`}>
        <div className="sideTop">
          <button className="iconBtn" onClick={() => setSidebarOpen((s) => !s)} title="Toggle sidebar">
            ☰
          </button>

          <button className="newChatBtn" onClick={newChat}>
            + New chat
          </button>
        </div>

        <div className="searchBox">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search chats..."
          />
        </div>

        <div className="chatList">
          {filteredChats.map((c) => (
            <div
              key={c.id}
              className={`chatItem ${c.id === activeChatId ? "active" : ""}`}
              onClick={() => {
                setActiveChatId(c.id);
                window.location.hash = `#/chat/${c.id}`;
              }}
            >
              <div className="chatTitle">{c.title || "New chat"}</div>
              <div className="chatMeta">{new Date(c.updatedAt).toLocaleDateString()}</div>

              <div className="chatActions">
                <button className="miniBtn" onClick={(e) => (e.stopPropagation(), shareChat(c.id))} title="Share">
                  ↗
                </button>
                <button className="miniBtn" onClick={(e) => (e.stopPropagation(), renameChat(c.id))} title="Rename">
                  ✎
                </button>
                <button className="miniBtn danger" onClick={(e) => (e.stopPropagation(), deleteChat(c.id))} title="Delete">
                  🗑
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="sideBottom">
          <div className="tiny">
            CodeNest Mentor • {nowLabel()}
          </div>
        </div>
      </aside>

      {/* MAIN */}
      <main className="main">
        {/* TOP BAR */}
        <div className="topbar">
          <div className="topTitle">
            <div className="brandDot" />
            <div>
              <div className="h1">AI Mentor</div>
              <div className="sub">Study-only • C++ / DSA / MERN / DBMS / OS</div>
            </div>
          </div>

          <div className="topActions">
            <button className="pill" onClick={() => shareChat(activeChat.id)}>
              Share
            </button>
            <button className="pill ghost" onClick={newChat}>
              New
            </button>
          </div>
        </div>

        {/* CHAT */}
        <div className="chatWrap">
          <div ref={listRef} className="chatBody">
            {activeChat?.messages?.map((m, idx) => (
              <div key={idx} className={`msgRow ${m.role}`}>
                <div className="avatar">{m.role === "user" ? "You" : "AI"}</div>
                <div className="bubble">
                  <div className="text">{m.content}</div>

                  {/* image preview on the message (UI only) */}
                  {m?.meta?.imagePreview ? (
                    <img className="imgPreview" src={m.meta.imagePreview} alt="uploaded" />
                  ) : null}

                  {m?.meta?.link ? (
                    <a className="linkPreview" href={m.meta.link} target="_blank" rel="noreferrer">
                      {m.meta.link}
                    </a>
                  ) : null}
                </div>
              </div>
            ))}

            {loading ? (
              <div className="msgRow assistant">
                <div className="avatar">AI</div>
                <div className="bubble">
                  <div className="typing">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          {/* COMPOSER */}
          <div className="composer">
            {/* attachments preview row */}
            {(imagePreview || linkText) && (
              <div className="attachRow">
                {imagePreview && (
                  <div className="attachPill">
                    🖼 {imageFile?.name || "image"}
                    <button className="x" onClick={() => { setImageFile(null); URL.revokeObjectURL(imagePreview); setImagePreview(""); }}>
                      ×
                    </button>
                  </div>
                )}
                {linkText && (
                  <div className="attachPill">
                    🔗 {linkText}
                    <button className="x" onClick={() => setLinkText("")}>×</button>
                  </div>
                )}
              </div>
            )}

            <div className="composerRow">
              <button
                className="iconBtn"
                title="Upload image"
                onClick={() => fileRef.current?.click()}
                disabled={loading}
              >
                🖼
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={(e) => onPickImage(e.target.files?.[0])}
              />

              <button
                className="iconBtn"
                title="Attach link"
                onClick={() => {
                  const l = prompt("Paste a link (e.g., problem URL / docs URL)");
                  if (l) setLinkText(l.trim());
                }}
                disabled={loading}
              >
                🔗
              </button>

              <textarea
                className="composerInput"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Message AI Mentor… (study questions only)"
                rows={1}
                disabled={loading}
              />

              <button className="sendBtn" onClick={send} disabled={loading}>
                ➤
              </button>
            </div>

            <div className="hint">
              Enter to send • Shift+Enter for new line • Study-only mentor
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
