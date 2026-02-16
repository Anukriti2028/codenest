import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

function randomId(len = 8) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}
function randomPass(len = 6) {
  const chars = "abcdefghjkmnpqrstuvwxyz23456789";
  let out = "";
  for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

export default function Lobby() {
  const navigate = useNavigate();

  const [mode, setMode] = useState("create"); // create | join
  const [roomId, setRoomId] = useState("");
  const [password, setPassword] = useState("");

  // when create mode: we can generate defaults
  const generated = useMemo(() => {
    const id = randomId(10);
    const pass = randomPass(8);
    return { id, pass };
  }, []);

  const shareLink =
    roomId && password
      ? `${window.location.origin}/room/${roomId}?pw=${encodeURIComponent(password)}`
      : "";

  const handleGenerate = () => {
    setRoomId(generated.id);
    setPassword(generated.pass);
  };

  const handleCopy = async () => {
    if (!shareLink) return;
    await navigator.clipboard.writeText(shareLink);
    alert("Share link copied!");
  };

  const handleGo = () => {
    if (!roomId.trim()) return alert("Enter Room ID");
    if (!password.trim()) return alert("Enter Password");
    navigate(`/room/${roomId}?pw=${encodeURIComponent(password)}`);
  };

  return (
    <div className="cn-page">
      <div className="cn-shell">
        <h1 className="cn-title">My Room</h1>
        <p className="cn-subtitle">
          Create a private room, share the link, and start video + chat + whiteboard + screen share.
        </p>

        <div className="cn-tabs">
          <button
            className={`cn-tab ${mode === "create" ? "active" : ""}`}
            onClick={() => setMode("create")}
          >
            Create Room
          </button>
          <button
            className={`cn-tab ${mode === "join" ? "active" : ""}`}
            onClick={() => setMode("join")}
          >
            Join Room
          </button>
        </div>

        <div className="cn-card">
          {mode === "create" ? (
            <>
              <div className="cn-row">
                <button className="cn-btn" onClick={handleGenerate}>
                  Generate Room
                </button>
                <button className="cn-btn ghost" onClick={() => { setRoomId(""); setPassword(""); }}>
                  Reset
                </button>
              </div>

              <div className="cn-grid2">
                <div>
                  <label className="cn-label">Room ID</label>
                  <input
                    className="cn-input"
                    placeholder="Click Generate"
                    value={roomId}
                    onChange={(e) => setRoomId(e.target.value.toUpperCase())}
                  />
                </div>
                <div>
                  <label className="cn-label">Password</label>
                  <input
                    className="cn-input"
                    placeholder="Click Generate"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <div className="cn-share">
                <div className="cn-share-box">
                  <div className="cn-share-title">Share Link</div>
                  <div className="cn-share-link">{shareLink || "Generate room to get link"}</div>
                </div>

                <div className="cn-row">
                  <button className="cn-btn ghost" onClick={handleCopy} disabled={!shareLink}>
                    Copy Link
                  </button>
                  <button className="cn-btn" onClick={handleGo} disabled={!shareLink}>
                    Enter Room
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="cn-grid2">
                <div>
                  <label className="cn-label">Room ID</label>
                  <input
                    className="cn-input"
                    placeholder="e.g. AB12CD34EF"
                    value={roomId}
                    onChange={(e) => setRoomId(e.target.value.toUpperCase())}
                  />
                </div>
                <div>
                  <label className="cn-label">Password</label>
                  <input
                    className="cn-input"
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <div className="cn-row">
                <button className="cn-btn" onClick={handleGo}>
                  Join Room
                </button>
              </div>
            </>
          )}
        </div>

        <div className="cn-hint">
          Tip: Password is checked by your server later (recommended). For now it’s passed in the URL for demo.
        </div>
      </div>
    </div>
  );
}
