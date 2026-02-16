import { useEffect, useRef, useState } from "react";
import "boxicons/css/boxicons.min.css";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";

import Courses from "./components/courses.jsx";
import CodeEditor from "./components/CodeEditor.jsx";
import Login from "./components/login.jsx";
import Register from "./components/register.jsx";
import ForgotPassword from "./components/forgotpassword.jsx";
import AiMentor from "./components/AiMentor.jsx";

// ✅ NEW
import Dashboard from "./components/dashboard.jsx";

function HomePage({
  light,
  setLight,
  sidebar,
  setSidebar,
  wordIndex,
  words,
  showEditor,
  setShowEditor,
  observerRef,
}) {
  const navigate = useNavigate();

  // Scroll reveal
  useEffect(() => {
    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("show");
        });
      },
      { threshold: 0.15 }
    );

    document
      .querySelectorAll(".feature, .cta, .reveal, .mini-stat, .divider")
      .forEach((el) => observerRef.current.observe(el));

    return () => observerRef.current?.disconnect();
  }, [observerRef]);

  return (
    <>
      {/* NAVBAR */}
      <nav>
        <div
          className="logo"
          style={{ cursor: "pointer" }}
          onClick={() => navigate("/")}
        >
          CodeNest
        </div>

        <div className="nav-icons">
          <i
            className={`bx ${light ? "bx-sun" : "bx-moon"}`}
            onClick={() => setLight(!light)}
          ></i>
          <i className="bx bx-bell"></i>
          <i className="bx bx-user" onClick={() => setSidebar(!sidebar)}></i>
        </div>
      </nav>

      {/* SIDEBAR */}
      <aside className={`sidebar ${sidebar ? "active" : ""}`}>
        <ul>
          {/* ✅ UPDATED: Dashboard route */}
          <li
            onClick={() => {
              navigate("/dashboard");
              setSidebar(false);
            }}
          >
            <i className="bx bx-grid-alt"></i>Dashboard
          </li>

          <li
            onClick={() => {
              navigate("/courses");
              setSidebar(false);
            }}
          >
            <i className="bx bx-book"></i>Courses
          </li>

          <li>
            <i className="bx bx-home"></i>My Room
          </li>

          <li
            onClick={() => {
              navigate("/editor");
              setSidebar(false);
            }}
          >
            <i className="bx bx-code-alt"></i>Live Coding
          </li>

          <li>
            <i className="bx bx-edit"></i>Quizzes
          </li>
          <li>
            <i className="bx bx-trophy"></i>Leaderboard
          </li>

          <li
            onClick={() => {
              navigate("/account/ai-mentor");
              setSidebar(false);
            }}
          >
            <i className="bx bx-bot"></i>AI Mentor
          </li>

          <li className="logout">
            <i className="bx bx-log-out"></i>Logout
          </li>
        </ul>
      </aside>

      {/* HERO (UNCHANGED) */}
      <section className="hero">
        <div>
          <h1>
            Learn <span id="dynamicWord">{words[wordIndex]}</span> with{" "}
            <span>AI-powered</span> education
          </h1>

          <p>
            Practice coding, compete on leaderboards, attend live classes and
            grow with an AI mentor.
          </p>

          <button onClick={() => navigate("/auth")}>Get Started</button>
          <button className="secondary" onClick={() => navigate("/courses")}>
            Explore
          </button>
        </div>

        <div className="hero-showcase">
          <div className="editor">
            <div className="editor-header">
              <span className="dot red"></span>
              <span className="dot yellow"></span>
              <span className="dot green"></span>
            </div>
            <div className="editor-body">
              <div className="code-line">
                <span className="keyword">function</span>{" "}
                <span className="func">learn</span>() {"{"}
              </div>
              <div className="code-line">
                &nbsp;<span className="keyword">return</span>{" "}
                <span className="string">"Code. Compete. Grow."</span>;
              </div>
              <div className="code-line">{"}"}</div>
              <div className="code-line">
                <span className="func">learn</span>();
              </div>
            </div>
          </div>

          <div className="ai-badge">
            <i className="bx bx-bot"></i>
            <span>AI Mentor Active</span>
          </div>
        </div>
      </section>

      {/* PRO BACKGROUND BLOBS */}
      <div className="bg-blobs">
        <span className="blob b1" />
        <span className="blob b2" />
        <span className="blob b3" />
      </div>

      <div className="divider reveal" />

      {/* WHY CODENEST (PRO) */}
      <section className="pro-wrap">
        <header className="pro-head reveal" style={{ "--d": "0ms" }}>
          <p className="kicker">WHY CODENEST</p>
          <h2 className="pro-title">
            A modern way to <span className="accent">learn</span>,{" "}
            <span className="accent">practice</span> and{" "}
            <span className="accent">grow</span>
          </h2>
          <p className="pro-sub">
            Clean UI, smooth flow, and powerful guidance — built like a real
            product.
          </p>
        </header>

        <div className="pro-grid">
          {[
            {
              icon: "bx bx-code-alt",
              title: "Live Coding Workspace",
              desc: "A smooth coding environment that feels fast, focused and reliable.",
              meta: "Practice • Build • Improve",
            },
            {
              icon: "bx bx-bot",
              title: "AI Mentor Guidance",
              desc: "Instant hints, debugging, and structured learning recommendations.",
              meta: "Hints • Explain • Optimize",
            },
            {
              icon: "bx bx-trophy",
              title: "Challenges & Leaderboard",
              desc: "Momentum through challenges, progress tracking and friendly competition.",
              meta: "Compete • Track • Win",
            },
            {
              icon: "bx bx-book",
              title: "Industry-Ready Courses",
              desc: "Step-by-step courses designed for placement-focused learning paths.",
              meta: "Roadmap • Modules • Projects",
            },
          ].map((c, idx) => (
            <article
              className="pro-card reveal"
              key={c.title}
              style={{ "--d": `${idx * 90}ms` }}
            >
              <div className="pro-card-top">
                <div className="pro-ic">
                  <i className={c.icon} />
                </div>
                <div className="pro-meta">{c.meta}</div>
              </div>

              <h3>{c.title}</h3>
              <p>{c.desc}</p>

              <div className="pro-cta">
                <span>Explore</span>
                <i className="bx bx-right-arrow-alt" />
              </div>

              <span className="shine" />
            </article>
          ))}
        </div>

        <div className="pro-strip reveal" style={{ "--d": "420ms" }}>
          {[
            "Clean learning roadmap",
            "AI guidance anytime",
            "Project-first practice",
            "Placement-ready flow",
          ].map((t) => (
            <div className="strip-item" key={t}>
              <i className="bx bx-check-circle" />
              <span>{t}</span>
            </div>
          ))}
        </div>
      </section>

      {/* CTA (PRO) */}
      <section className="cta2 reveal" style={{ "--d": "0ms" }}>
        <div className="cta2-inner">
          <div className="cta2-left">
            <p className="kicker">GET STARTED</p>
            <h2>
              Build your next <span className="accent">breakthrough</span> with
              CodeNest
            </h2>
            <p className="cta2-sub">
              Join now and make learning feel structured, smooth and motivating.
            </p>

            <div className="cta2-actions">
              <button onClick={() => navigate("/auth")}>Join CodeNest</button>
              <button
                className="secondary"
                onClick={() => navigate("/courses")}
              >
                View Courses
              </button>
            </div>
          </div>

          <div className="cta2-right">
            <div className="cta2-glass">
              <div className="cta2-row">
                <i className="bx bx-bulb" />
                <div>
                  <strong>Smart Hints</strong>
                  <p>Understand logic, not just answers.</p>
                </div>
              </div>

              <div className="cta2-row">
                <i className="bx bx-shield-quarter" />
                <div>
                  <strong>Confidence</strong>
                  <p>Practice daily with clear next steps.</p>
                </div>
              </div>

              <div className="cta2-row">
                <i className="bx bx-rocket" />
                <div>
                  <strong>Fast Growth</strong>
                  <p>Projects + challenges + mentorship.</p>
                </div>
              </div>
            </div>

            <div className="cta2-orb" />
          </div>

          <span className="cta2-shine" />
        </div>
      </section>

      {/* FOOTER (PRO) */}
      <footer className="foot2">
        <div className="foot2-top">
          <div className="foot2-brand reveal" style={{ "--d": "0ms" }}>
            <h3>CodeNest</h3>
            <p>
              Learn. Build. Grow. A premium platform for coding practice and AI
              guided learning.
            </p>
            <div className="foot2-social">
              <a className="sbtn" href="#">
                <i className="bx bxl-twitter" />
              </a>
              <a className="sbtn" href="#">
                <i className="bx bxl-linkedin" />
              </a>
              <a className="sbtn" href="#">
                <i className="bx bxl-github" />
              </a>
            </div>
          </div>

          <div className="foot2-col reveal" style={{ "--d": "90ms" }}>
            <h4>Platform</h4>
            <ul>
              <li onClick={() => navigate("/courses")}>Courses</li>
              <li onClick={() => navigate("/editor")}>Live Coding</li>
              <li onClick={() => navigate("/account/ai-mentor")}>AI Mentor</li>
            </ul>
          </div>

          <div className="foot2-col reveal" style={{ "--d": "180ms" }}>
            <h4>Company</h4>
            <ul>
              <li>About</li>
              <li>Careers</li>
              <li>Contact</li>
            </ul>
          </div>

          <div className="foot2-col reveal" style={{ "--d": "270ms" }}>
            <h4>Newsletter</h4>
            <p className="small">Monthly updates. No spam.</p>
            <div className="nl">
              <input type="email" placeholder="you@example.com" />
              <button type="button">Subscribe</button>
            </div>
          </div>
        </div>

        <div className="foot2-bottom">
          <span>© {new Date().getFullYear()} CodeNest</span>
          <span className="dot">•</span>
          <span>
            Made with <span className="accent">AI + ❤️</span>
          </span>
        </div>
      </footer>

      {showEditor && (
        <div className="ide-modal">
          <CodeEditor light={light} onClose={() => setShowEditor(false)} />
        </div>
      )}
    </>
  );
}

export default function App() {
  const [light, setLight] = useState(false);
  const [sidebar, setSidebar] = useState(false);
  const [wordIndex, setWordIndex] = useState(0);
  const [showEditor, setShowEditor] = useState(false);

  const words = ["smarter", "faster", "stronger", "better"];
  const observerRef = useRef(null);

  useEffect(() => {
    const interval = setInterval(
      () => setWordIndex((prev) => (prev + 1) % words.length),
      2000
    );
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    document.body.classList.toggle("light", light);
  }, [light]);

  return (
    <Routes>
      {/* Landing */}
      <Route
        path="/"
        element={
          <HomePage
            light={light}
            setLight={setLight}
            sidebar={sidebar}
            setSidebar={setSidebar}
            wordIndex={wordIndex}
            words={words}
            showEditor={showEditor}
            setShowEditor={setShowEditor}
            observerRef={observerRef}
          />
        }
      />

      {/* ✅ NEW DASHBOARD */}
      <Route
        path="/dashboard"
        element={<Dashboard light={light} sidebar={sidebar} setSidebar={setSidebar} />}
      />

      <Route path="/auth" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      <Route path="/courses" element={<Courses />} />
      <Route path="/editor" element={<CodeEditor light={light} />} />
      <Route path="/account/ai-mentor" element={<AiMentor />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
