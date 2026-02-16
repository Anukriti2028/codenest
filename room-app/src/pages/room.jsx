import { useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";

export default function Room() {
  const { roomId } = useParams();
  const [searchParams] = useSearchParams();
  const pw = searchParams.get("pw") || "";

  const [tab, setTab] = useState("whiteboard"); // whiteboard | chat

  // later you will replace these with real device lists
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [sharing, setSharing] = useState(false);

  useEffect(() => {
    // Later: connect socket + verify room password server-side
    // Later: start WebRTC local stream
  }, [roomId, pw]);

  const roomLabel = useMemo(() => `Room ${roomId}`, [roomId]);

  return (
    <div className="cn-room">
      {/* Top Bar */}
      <header className="cn-room-top">
        <div className="cn-room-title">
          <div className="cn-badge">CodeNest</div>
          <div>
            <div className="cn-room-name">{roomLabel}</div>
            <div className="cn-room-sub">Secure session • Video • Chat • Whiteboard</div>
          </div>
        </div>

        <div className="cn-room-actions">
          <button className={`cn-pill ${micOn ? "" : "off"}`} onClick={() => setMicOn((v) => !v)}>
            {micOn ? "Mic On" : "Mic Off"}
          </button>
          <button className={`cn-pill ${camOn ? "" : "off"}`} onClick={() => setCamOn((v) => !v)}>
            {camOn ? "Cam On" : "Cam Off"}
          </button>
          <button className={`cn-pill ${sharing ? "on" : ""}`} onClick={() => setSharing((v) => !v)}>
            {sharing ? "Stop Share" : "Share Screen"}
          </button>
          <button className="cn-pill danger" onClick={() => window.history.back()}>
            Leave
          </button>
        </div>
      </header>

      {/* Main */}
      <main className="cn-room-main">
        {/* Left: Video Grid */}
        <section className="cn-video">
          <div className="cn-video-grid">
            <div className="cn-video-tile">
              <div className="cn-video-thumb">Local Video</div>
              <div className="cn-video-meta">You</div>
            </div>
            <div className="cn-video-tile">
              <div className="cn-video-thumb">Remote Video</div>
              <div className="cn-video-meta">Peer</div>
            </div>
          </div>

          {/* Device Row */}
          <div className="cn-devices">
            <div className="cn-device">
              <label className="cn-label">Microphone</label>
              <select className="cn-select">
                <option>Default Mic</option>
              </select>
            </div>
            <div className="cn-device">
              <label className="cn-label">Speaker / Bluetooth</label>
              <select className="cn-select">
                <option>Default Output</option>
              </select>
            </div>
            <div className="cn-device">
              <label className="cn-label">Camera</label>
              <select className="cn-select">
                <option>Default Camera</option>
              </select>
            </div>
          </div>
        </section>

        {/* Right: Whiteboard/Chat */}
        <aside className="cn-side">
          <div className="cn-side-tabs">
            <button className={`cn-side-tab ${tab === "whiteboard" ? "active" : ""}`} onClick={() => setTab("whiteboard")}>
              Whiteboard
            </button>
            <button className={`cn-side-tab ${tab === "chat" ? "active" : ""}`} onClick={() => setTab("chat")}>
              Chat
            </button>
          </div>

          <div className="cn-side-body">
            {tab === "whiteboard" ? (
              <div className="cn-board">
                <div className="cn-board-toolbar">
                  <button className="cn-mini">Pen</button>
                  <button className="cn-mini">Eraser</button>
                  <button className="cn-mini">Clear</button>
                </div>
                <div className="cn-board-canvas">
                  {/* Later: real canvas here */}
                  Whiteboard Canvas Area
                </div>
              </div>
            ) : (
              <div className="cn-chat">
                <div className="cn-chat-messages">
                  <div className="cn-msg other">Hi 👋</div>
                  <div className="cn-msg me">Hello! Let’s start.</div>
                </div>
                <div className="cn-chat-input">
                  <input className="cn-input" placeholder="Type a message..." />
                  <button className="cn-btn">Send</button>
                </div>
              </div>
            )}
          </div>
        </aside>
      </main>
    </div>
  );
}
