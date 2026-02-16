import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Register() {
  const navigate = useNavigate();

  const goBack = () => {
    if (window.history.length > 1) navigate(-1);
    else navigate("/");
  };

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [human, setHuman] = useState(false);

  const [touched, setTouched] = useState({
    name: false,
    email: false,
    password: false,
    confirm: false,
    human: false,
  });

  // ✅ added: loading + error state (doesn't change UI unless you want to display it)
  const [loading, setLoading] = useState(false);

  const emailValid = useMemo(
    () => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email),
    [email]
  );

  const rules = useMemo(() => {
    const p = password || "";
    return {
      len: p.length >= 8,
      upper: /[A-Z]/.test(p),
      lower: /[a-z]/.test(p),
      num: /\d/.test(p),
      special: /[^A-Za-z0-9]/.test(p),
    };
  }, [password]);

  const allRulesOk = useMemo(() => Object.values(rules).every(Boolean), [rules]);
  const match = useMemo(() => confirm && confirm === password, [confirm, password]);

  const canSubmit =
    name.trim().length >= 2 && emailValid && allRulesOk && match && human;

  async function submit(e) {
    e.preventDefault();
    setTouched({
      name: true,
      email: true,
      password: true,
      confirm: true,
      human: true,
    });

    if (!canSubmit) return;

    try {
      setLoading(true);

      // ✅ call backend to actually create user in MongoDB
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        alert(data?.message || "Signup failed. Please try again.");
        return;
      }

      // ✅ store token/user (optional but recommended)
      if (data?.token) localStorage.setItem("token", data.token);
      if (data?.user) localStorage.setItem("user", JSON.stringify(data.user));

      // ✅ success
      navigate("/courses");
    } catch (err) {
      console.error("Signup error:", err);
      alert("Network error: backend not reachable.");
    } finally {
      setLoading(false);
    }
  }

  const social = (provider) => alert(`${provider} signup will be connected later ✅`);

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

          <h1>Register</h1>
          <p>Create your account to save progress.</p>
        </div>

        <form className="authForm2" onSubmit={submit}>
          <div className="field2">
            <label>Full Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={() => setTouched((p) => ({ ...p, name: true }))}
              placeholder="Your name"
              className={touched.name && name && name.trim().length < 2 ? "error" : ""}
              autoComplete="name"
            />
            {touched.name && name && name.trim().length < 2 && (
              <span className="err2">Name must be at least 2 characters.</span>
            )}
          </div>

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
              placeholder="Create a strong password"
              className={touched.password && password && !allRulesOk ? "error" : ""}
              autoComplete="new-password"
            />
            <div className="rules2">
              <span className={rules.len ? "ok" : ""}>8+</span>
              <span className={rules.upper ? "ok" : ""}>A-Z</span>
              <span className={rules.lower ? "ok" : ""}>a-z</span>
              <span className={rules.num ? "ok" : ""}>0-9</span>
              <span className={rules.special ? "ok" : ""}>@#!</span>
            </div>
            {touched.password && password && !allRulesOk && (
              <span className="err2">Password does not meet the rules.</span>
            )}
          </div>

          <div className="field2">
            <label>Confirm Password</label>
            <input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              onBlur={() => setTouched((p) => ({ ...p, confirm: true }))}
              placeholder="Confirm password"
              className={touched.confirm && confirm && !match ? "error" : ""}
              autoComplete="new-password"
            />
            {touched.confirm && confirm && !match && (
              <span className="err2">Passwords do not match.</span>
            )}
          </div>

          <label className="captcha2">
            <input
              type="checkbox"
              checked={human}
              onChange={(e) => setHuman(e.target.checked)}
              onBlur={() => setTouched((p) => ({ ...p, human: true }))}
            />
            I am a human (captcha)
          </label>
          {touched.human && !human && (
            <span className="err2">Please verify you are human.</span>
          )}

          <button className="primary2" disabled={!canSubmit || loading} type="submit">
            {loading ? "Creating..." : "Create account"}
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
            Already have an account?{" "}
            <button type="button" className="linkInline2" onClick={() => navigate("/auth")}>
              Login
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}
