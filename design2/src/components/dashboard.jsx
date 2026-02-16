import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "boxicons/css/boxicons.min.css";

function clamp(n, a, b) {
  return Math.max(a, Math.min(b, n));
}

function formatShort(d) {
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function buildHeatmap(days = 98) {
  // 14 weeks * 7 = 98
  const today = new Date();
  const arr = [];
  for (let i = days - 1; i >= 0; i--) {
    const dt = new Date(today);
    dt.setDate(today.getDate() - i);

    // mock activity level (0..4)
    const r = Math.random();
    const level =
      r < 0.35 ? 0 : r < 0.55 ? 1 : r < 0.72 ? 2 : r < 0.88 ? 3 : 4;

    arr.push({ date: dt, level });
  }
  return arr;
}

export default function Dashboard({ light, sidebar, setSidebar }) {
  const navigate = useNavigate();
  const [range, setRange] = useState("14w"); // 14 weeks view

  // Mock numbers (later replace with backend)
  const stats = useMemo(() => {
    const streak = 9;
    const bestStreak = 17;
    const weeklyMinutes = 240;
    const solved = 38;
    const totalLessons = 120;
    const completedLessons = 54;
    const pct = Math.round((completedLessons / totalLessons) * 100);
    return {
      streak,
      bestStreak,
      weeklyMinutes,
      solved,
      totalLessons,
      completedLessons,
      pct,
    };
  }, []);

  const heat = useMemo(() => {
    const days = range === "8w" ? 56 : 98;
    return buildHeatmap(days);
  }, [range]);

  const courses = useMemo(
    () => [
      { title: "C++ Fundamentals", pct: 72, tag: "DSA Base", icon: "bx bx-code-alt" },
      { title: "Web Dev (MERN)", pct: 44, tag: "Projects", icon: "bx bx-layer" },
      { title: "DBMS + SQL", pct: 58, tag: "Core", icon: "bx bx-data" },
      { title: "OS + Linux", pct: 31, tag: "Core", icon: "bx bx-terminal" },
    ],
    []
  );

  const badges = useMemo(
    () => [
      { name: "7-Day Streak", icon: "bx bx-flame", tone: "hot" },
      { name: "First Course Completed", icon: "bx bx-medal", tone: "gold" },
      { name: "50 Problems Solved", icon: "bx bx-badge-check", tone: "mint" },
      { name: "Consistency", icon: "bx bx-calendar-check", tone: "blue" },
    ],
    []
  );

  const ringStyle = useMemo(() => {
    const pct = clamp(stats.pct, 0, 100);
    return { "--p": `${pct}%` };
  }, [stats.pct]);

  return (
    <div className="dash">
      {/* Top bar (matches your vibe) */}
      <div className="dash-top">
        <div className="dash-left">
          <button className="dash-menu" onClick={() => setSidebar(!sidebar)} type="button">
            <i className="bx bx-menu" />
          </button>
          <div className="dash-title">
            <h1>Dashboard</h1>
            <p>Track your progress, streaks, and course completion.</p>
          </div>
        </div>

        <div className="dash-actions">
          <button className="dash-btn ghost" onClick={() => navigate("/courses")} type="button">
            <i className="bx bx-book" />
            Browse Courses
          </button>
          <button className="dash-btn" onClick={() => navigate("/editor")} type="button">
            <i className="bx bx-code-alt" />
            Start Coding
          </button>
        </div>
      </div>

      {/* Grid */}
      <div className="dash-grid">
        {/* Streak card */}
        <section className="card streak">
          <div className="card-head">
            <div className="card-ic">
              <i className="bx bx-flame" />
            </div>
            <div>
              <h3>Daily Streak</h3>
              <p>Keep the momentum going</p>
            </div>
          </div>

          <div className="streak-body">
            <div className="streak-num">
              <span className="big">{stats.streak}</span>
              <span className="unit">days</span>
            </div>

            <div className="streak-meta">
              <div className="pill">
                <i className="bx bx-trending-up" />
                Best: <strong>{stats.bestStreak} days</strong>
              </div>
              <div className="pill">
                <i className="bx bx-time-five" />
                This week: <strong>{stats.weeklyMinutes} min</strong>
              </div>
              <div className="pill">
                <i className="bx bx-check-circle" />
                Solved: <strong>{stats.solved}</strong>
              </div>
            </div>

            <div className="streak-cta">
              <button className="dash-btn" onClick={() => navigate("/courses")} type="button">
                Continue Learning
              </button>
              <button className="dash-btn ghost" onClick={() => navigate("/account/ai-mentor")} type="button">
                Ask AI Mentor
              </button>
            </div>
          </div>

          <span className="card-shine" />
        </section>

        {/* Completion ring */}
        <section className="card ring">
          <div className="card-head">
            <div className="card-ic">
              <i className="bx bx-pie-chart-alt-2" />
            </div>
            <div>
              <h3>Overall Completion</h3>
              <p>Lessons completed vs total</p>
            </div>
          </div>

          <div className="ring-wrap">
            <div className="ring-visual" style={ringStyle} aria-label="Completion ring">
              <div className="ring-inner">
                <div className="ring-pct">{stats.pct}%</div>
                <div className="ring-sub">
                  {stats.completedLessons}/{stats.totalLessons} lessons
                </div>
              </div>
            </div>

            <div className="ring-list">
              {courses.slice(0, 3).map((c) => (
                <div className="mini" key={c.title}>
                  <div className="mini-left">
                    <i className={`${c.icon} mini-ic`} />
                    <div>
                      <div className="mini-title">{c.title}</div>
                      <div className="mini-tag">{c.tag}</div>
                    </div>
                  </div>
                  <div className="mini-right">
                    <span>{c.pct}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <span className="card-shine" />
        </section>

        {/* Heatmap */}
        <section className="card heatmap">
          <div className="card-head heat-head">
            <div className="card-ic">
              <i className="bx bx-calendar" />
            </div>
            <div className="heat-title">
              <h3>Activity Heatmap</h3>
              <p>Consistency across days</p>
            </div>

            <div className="heat-controls">
              <button
                className={`seg ${range === "8w" ? "active" : ""}`}
                onClick={() => setRange("8w")}
                type="button"
              >
                8W
              </button>
              <button
                className={`seg ${range === "14w" ? "active" : ""}`}
                onClick={() => setRange("14w")}
                type="button"
              >
                14W
              </button>
            </div>
          </div>

          <div className="heat-wrap">
            <div className="heat-grid">
              {heat.map((d, i) => (
                <div
                  key={i}
                  className={`cell l${d.level}`}
                  title={`${formatShort(d.date)} • level ${d.level}`}
                />
              ))}
            </div>

            <div className="heat-legend">
              <span>Less</span>
              <div className="legend-cells">
                <span className="cell l0" />
                <span className="cell l1" />
                <span className="cell l2" />
                <span className="cell l3" />
                <span className="cell l4" />
              </div>
              <span>More</span>
            </div>
          </div>

          <span className="card-shine" />
        </section>

        {/* Badges */}
        <section className="card badges">
          <div className="card-head">
            <div className="card-ic">
              <i className="bx bx-medal" />
            </div>
            <div>
              <h3>Badges</h3>
              <p>Rewards for consistency</p>
            </div>
          </div>

          <div className="badges-grid">
            {badges.map((b) => (
              <div className={`badge ${b.tone}`} key={b.name}>
                <div className="badge-ic">
                  <i className={b.icon} />
                </div>
                <div className="badge-name">{b.name}</div>
              </div>
            ))}
          </div>

          <div className="badges-foot">
            <button className="dash-btn ghost" type="button" onClick={() => navigate("/courses")}>
              Unlock more badges
              <i className="bx bx-right-arrow-alt" />
            </button>
          </div>

          <span className="card-shine" />
        </section>

        {/* Courses progress list */}
        <section className="card course-progress">
          <div className="card-head">
            <div className="card-ic">
              <i className="bx bx-book-open" />
            </div>
            <div>
              <h3>Course Progress</h3>
              <p>What to complete next</p>
            </div>
          </div>

          <div className="cp-list">
            {courses.map((c) => (
              <div className="cp-item" key={c.title}>
                <div className="cp-top">
                  <div className="cp-left">
                    <i className={`${c.icon} cp-ic`} />
                    <div>
                      <div className="cp-title">{c.title}</div>
                      <div className="cp-tag">{c.tag}</div>
                    </div>
                  </div>

                  <div className="cp-pct">{c.pct}%</div>
                </div>

                <div className="bar">
                  <span className="fill" style={{ width: `${clamp(c.pct, 0, 100)}%` }} />
                </div>
              </div>
            ))}
          </div>

          <div className="cp-foot">
            <button className="dash-btn" type="button" onClick={() => navigate("/courses")}>
              Continue Courses
              <i className="bx bx-right-arrow-alt" />
            </button>
          </div>

          <span className="card-shine" />
        </section>
      </div>
    </div>
  );
}
