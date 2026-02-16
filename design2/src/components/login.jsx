import { useNavigate } from "react-router-dom";
import { useMemo, useState } from "react";

export default function Login() {
  const navigate = useNavigate();

  const goBack = () => {
    if (window.history.length > 1) navigate(-1);
    else navigate("/");
  };

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [human, setHuman] = useState(false);
  const [touched, setTouched] = useState({
    email: false,
    password: false,
    human: false,
  });

  // ✅ added: loading state (doesn't change UI except button text)
  const [loading, setLoading] = useState(false);

  const emailValid = useMemo(
    () => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email),
    [email]
  );

  const canSubmit = emailValid && password.length >= 6 && human;

  const submit = async (e) => {
    e.preventDefault();
    setTouched({ email: true, password: true, human: true });
    if (!canSubmit) return;

    try {
      setLoading(true);

      // ✅ call backend to validate login from MongoDB
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        alert(data?.message || "Login failed. Please try again.");
        return;
      }

      // ✅ store token/user (optional but recommended)
      if (data?.token) localStorage.setItem("token", data.token);
      if (data?.user) localStorage.setItem("user", JSON.stringify(data.user));

      navigate("/courses");
    } catch (err) {
      console.error("Login error:", err);
      alert("Network error: backend not reachable.");
    } finally {
      setLoading(false);
    }
  };

  const social = (provider) => alert(`${provider} login will be connected later ✅`);

  return (
    <div className="authTheme">
      <div className="authCard2">
        <div className="authTop2">
          <div className="authBrand2" onClick={() => navigate("/")}>
            <span className="dot2" />
            <span>CodeNest</span>
          </div>

          {/* ✅ Back row */}
          <div className="authBackRow">
            <button type="button" className="authBackBtn" onClick={goBack}>
              ← Back
            </button>
          </div>

          <h1>Login</h1>
          <p>Sign in to continue learning.</p>
        </div>

        <form className="authForm2" onSubmit={submit}>
          <div className="field2">
            <label>Email</label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => setTouched((p) => ({ ...p, email: true }))}
              placeholder="you@example.com"
              className={touched.email && email && !emailValid ? "error" : ""}
              autoComplete="email"
              inputMode="email"
            />
            {touched.email && email && !emailValid && (
              <span className="err2">Enter a valid email.</span>
            )}
          </div>

          <div className="field2">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onBlur={() => setTouched((p) => ({ ...p, password: true }))}
              placeholder="Enter password"
              className={touched.password && password && password.length < 6 ? "error" : ""}
              autoComplete="current-password"
            />
            {touched.password && password && password.length < 6 && (
              <span className="err2">Password must be at least 6 characters.</span>
            )}
          </div>

          <div className="meta2">
            <label className="captcha2">
              <input
                type="checkbox"
                checked={human}
                onChange={(e) => setHuman(e.target.checked)}
                onBlur={() => setTouched((p) => ({ ...p, human: true }))}
              />
              I am a human (captcha)
            </label>

            <button type="button" className="link2" onClick={() => navigate("/forgot-password")}>
              Forgot password?
            </button>
          </div>

          {touched.human && !human && (
            <span className="err2">Please verify you are human.</span>
          )}

          <button className="primary2" disabled={!canSubmit || loading} type="submit">
            {loading ? "Logging in..." : "Login"}
          </button>

          <div className="divider2">
            <span>or continue with</span>
          </div>

          <div className="socialRow2">
            <button type="button" className="social2" onClick={() => social("Google")}>
              <span className="socialIcon2">G</span> Continue with Google
            </button>
            <button type="button" className="social2" onClick={() => social("GitHub")}>
              <span className="socialIcon2">⌂</span> Continue with GitHub
            </button>
          </div>

          <p className="bottom2">
            New user?{" "}
            <button type="button" className="linkInline2" onClick={() => navigate("/register")}>
              Sign up
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}
