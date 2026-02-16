import React, { useMemo, useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "boxicons/css/boxicons.min.css";

const clamp = (n, min = 0, max = 100) => Math.max(min, Math.min(max, n));

function ProgressRing({ value = 0, size = 44, stroke = 6, theme = "dark" }) {
  const v = clamp(value);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (v / 100) * c;

  const isLight = theme === "light";
  const track = isLight ? "rgba(0,0,0,0.10)" : "rgba(255,255,255,0.12)";
  const ring = isLight ? "rgba(124, 58, 237, 0.95)" : "rgba(203,166,247,0.95)";
  const text = isLight ? "rgba(0,0,0,0.75)" : "rgba(255,255,255,0.90)";

  return (
    <div style={{ width: size, height: size, position: "relative" }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="transparent" stroke={track} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="transparent"
          stroke={ring}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: "stroke-dashoffset 350ms ease" }}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "grid",
          placeItems: "center",
          fontSize: 12,
          fontWeight: 900,
          color: text,
        }}
      >
        {v}%
      </div>
    </div>
  );
}

// ---------------------- DATA (Replace later with backend) ----------------------
const YT_SETUP_VIDEO = "https://www.youtube.com/embed/VvYhfj2g4Zo";
const VSCODE_LINK = "https://code.visualstudio.com/download";

const TRACK_TOTALS = { cppLang: 11, javaLang: 11, dsaCore: 54 };

// demo user progress (replace later)
const userProgress = {
  cppLang: { completed: 4, started: true },
  javaLang: { completed: 0, started: false },
  dsaCore: { completed: 4, started: true },
};

// Accordion groups (left side)
// Add more lectures later by pushing inside lectures array.
const CPP_PLAYER_GROUPS = [
  {
    id: "cpp-g1",
    label: "Module 01",
    subtitle: "Getting Started",
    lectures: [
      {
        id: "cpp-install",
        title: "Installation & Setup",
        duration: "32:10",
        type: "video",
        embedUrl: "https://www.youtube.com/embed/VvYhfj2g4Zo",
        // ✅ keep ONLY here
        resources: [{ label: "Download VS Code", href: "https://code.visualstudio.com/download" }],
      },
    ],
  },

  {
    id: "cpp-g2",
    label: "Module 02",
    subtitle: "Basics",
    lectures: [
      {
        id: "cpp-intro",
        title: "Lesson 1: Introduction to C++",
        duration: "Video",
        type: "video",
        embedUrl: "https://www.youtube.com/embed/bL-o2xBENY0",
      },
      {
        id: "cpp-io-vars",
        title: "Lesson 2: Variables + Input/Output",
        duration: "Video",
        type: "video",
        embedUrl: "https://www.youtube.com/embed/sv1ofY9B1q0",
      },
      {
        id: "cpp-operators",
        title: "Lesson 3: Operators",
        duration: "Video",
        type: "video",
        embedUrl: "https://www.youtube.com/embed/QAemAVPZKKc",
      },
    ],
  },

  {
    id: "cpp-g3",
    label: "Module 03",
    subtitle: "Conditions",
    lectures: [
      {
        id: "cpp-conditions",
        title: "Lesson 1: Conditions in C++",
        duration: "Video",
        type: "video",
        embedUrl: "https://www.youtube.com/embed/fjCyOjGFfU0",
      },
    ],
  },

  {
    id: "cpp-g4",
    label: "Module 04",
    subtitle: "Loops + Patterns",
    lectures: [
      {
        id: "cpp-loops",
        title: "Lesson 1: Loops in C++",
        duration: "Video",
        type: "video",
        embedUrl: "https://www.youtube.com/embed/jdg-W5Y4TTg",
      },
      {
        id: "cpp-pattern-1",
        title: "Lesson 2: Pattern Printing (Part 1)",
        duration: "Video",
        type: "video",
        embedUrl: "https://www.youtube.com/embed/WZizrQiXhYo",
      },
      {
        id: "cpp-pattern-2",
        title: "Lesson 3: Pattern Printing (Part 2)",
        duration: "Video",
        type: "video",
        embedUrl: "https://www.youtube.com/embed/RyaN6tRI2r8",
      },
    ],
  },

  {
    id: "cpp-g5",
    label: "Module 05",
    subtitle: "Functions",
    lectures: [
      {
        id: "cpp-functions",
        title: "Lesson 1: Functions in C++",
        duration: "Video",
        type: "video",
        embedUrl: "https://www.youtube.com/embed/QP_dA2E9E_w",
      },
      {
        id: "cpp-passby",
        title: "Lesson 2: Pass by Value / Pass by Reference",
        duration: "Video",
        type: "video",
        embedUrl: "https://www.youtube.com/embed/orKvRjhdRus",
      },
    ],
  },

  {
    id: "cpp-g6",
    label: "Module 06",
    subtitle: "Pointers",
    lectures: [
      {
        id: "cpp-pointers",
        title: "Lesson 1: Pointers in C++",
        duration: "Video",
        type: "video",
        embedUrl: "https://www.youtube.com/embed/qYEjR6M0wSk",
      },
    ],
  },

  {
    id: "cpp-g7",
    label: "Module 07",
    subtitle: "OOPS in C++",
    lectures: [
      {
        id: "cpp-oops",
        title: "Lesson 1: OOPS in C++",
        duration: "Video",
        type: "video",
        embedUrl: "https://www.youtube.com/embed/iw1Xf_33YM0",
      },
      {
        id: "cpp-ctor-dtor",
        title: "Lesson 2: Constructor & Destructor",
        duration: "Video",
        type: "video",
        embedUrl: "https://www.youtube.com/embed/sNiiJ16dLz0",
      },
      {
        id: "cpp-static",
        title: "Lesson 3: Static Data Members",
        duration: "Video",
        type: "video",
        embedUrl: "https://www.youtube.com/embed/ZIL8t5AoGmQ",
      },
      {
        id: "cpp-inheritance",
        title: "Lesson 4: Inheritance",
        duration: "Video",
        type: "video",
        embedUrl: "https://www.youtube.com/embed/qq3BY4viEB4",
      },
      {
        id: "cpp-types-inh",
        title: "Lesson 5: Types of Inheritance",
        duration: "Video",
        type: "video",
        embedUrl: "https://www.youtube.com/embed/ww02EpE4DZo",
      },
      {
        id: "cpp-polymorphism",
        title: "Lesson 6: Polymorphism",
        duration: "Video",
        type: "video",
        embedUrl: "https://www.youtube.com/embed/p2h8rGnkD0o",
      },
    ],
  },
];


const JAVA_PLAYER_GROUPS = [
  {
    id: "java-g1",
    label: "Module 01",
    subtitle: "Getting Started",
    lectures: [
      {
        id: "java-install",
        title: "Installation & Setup",
        duration: "32:10",
        type: "video",
        embedUrl: YT_SETUP_VIDEO,
        resources: [{ label: "Download VS Code", href: VSCODE_LINK }],
      },
    ],
  },
  { id: "java-g2", label: "Module 02", subtitle: "Basics", lectures: [] },
  { id: "java-g3", label: "Module 03", subtitle: "OOP Basics", lectures: [] },
  { id: "java-g4", label: "Module 04", subtitle: "Loops", lectures: [] },
];

// UI cards
function ModuleCard({ icon, title, desc, tag, progress, onClick }) {
  return (
    <button className="moduleCard" onClick={onClick}>
      <div className="cardTop">
        <div className="iconBubble">
          <i className={icon} />
        </div>
        <span className="chip">{tag}</span>
      </div>

      <div className="titleRow">
        <div className="cardTitle">{title}</div>
        <ProgressRing value={progress} size={52} stroke={7} theme="dark" />
      </div>

      <div className="cardDesc">{desc}</div>

      <div className="cardFoot">
        <span style={{ opacity: 0.82, fontSize: 12 }}>{progress}% complete</span>
        <span className="openText">
          Open <i className="bx bx-chevron-right" />
        </span>
      </div>
    </button>
  );
}

function MiniCard({ icon, title, desc, chip, onClick }) {
  return (
    <button className="moduleCard" onClick={onClick}>
      <div className="cardTop">
        <div className="iconBubble">
          <i className={icon} />
        </div>
        <span className="chip">{chip}</span>
      </div>

      <div className="cardTitle">{title}</div>
      <div className="cardDesc">{desc}</div>

      <div className="cardFoot">
        <span className="openText">
          Open <i className="bx bx-chevron-right" />
        </span>
      </div>
    </button>
  );
}

// localStorage helpers
function lsGet(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}
function lsSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
}

export default function Courses() {
  const navigate = useNavigate();

  const [active, setActive] = useState(null); // null | "DSA" | "APTITUDE" | "DSA_QUESTIONS"

  // DSA flow
  const [dsaLang, setDsaLang] = useState(null); // null | "cpp" | "java"
  const [dsaTrack, setDsaTrack] = useState(null); // null | "lang" | "dsa"
  const [trackMode, setTrackMode] = useState("select"); // "select" | "milestone" | "player"

  // Player state
  const [openGroupId, setOpenGroupId] = useState(null);
  const [selectedLectureId, setSelectedLectureId] = useState(null);
  const [completedLectureIds, setCompletedLectureIds] = useState(() => new Set());

  // for nice UX (optional) scroll active lecture into view
  const activeLectureRef = useRef(null);

  // keys per course (C++ and Java separate)
  const storageKey = useMemo(() => {
    if (!dsaLang) return null;
    return `codenest_progress_${dsaLang}_lang`;
  }, [dsaLang]);

  const getTrackKey = () => {
    if (active !== "DSA") return null;
    if (!dsaLang || !dsaTrack) return null;
    if (dsaTrack === "dsa") return "dsaCore";
    return dsaLang === "cpp" ? "cppLang" : "javaLang";
  };

  const milestone = useMemo(() => {
    const key = getTrackKey();
    if (!key) return null;
    const total = TRACK_TOTALS[key] ?? 0;
    const completed = userProgress[key]?.completed ?? 0;
    const started = !!userProgress[key]?.started;
    const percent = total ? Math.round((completed / total) * 100) : 0;
    return { key, total, completed, started, percent };
  }, [active, dsaLang, dsaTrack]);

  const trackTitle = useMemo(() => {
    if (active !== "DSA" || !dsaLang || !dsaTrack) return "";
    if (dsaTrack === "dsa") return "Mastering Data Structures And Algorithms";
    return dsaLang === "cpp" ? "Mastering C++" : "Mastering Java";
  }, [active, dsaLang, dsaTrack]);

  const playerGroups = useMemo(() => {
    if (dsaLang === "cpp") return CPP_PLAYER_GROUPS;
    if (dsaLang === "java") return JAVA_PLAYER_GROUPS;
    return [];
  }, [dsaLang]);

  const flattenedLectures = useMemo(() => {
    return playerGroups.flatMap((g) => g.lectures.map((l) => ({ ...l, groupId: g.id })));
  }, [playerGroups]);

  const selectedLecture = useMemo(() => {
    return (
      flattenedLectures.find((l) => l.id === selectedLectureId) ||
      flattenedLectures.find((l) => l.type === "video") ||
      flattenedLectures[0] ||
      null
    );
  }, [flattenedLectures, selectedLectureId]);

  // ---------- LOAD progress on entering player ----------
  useEffect(() => {
    if (trackMode !== "player") return;
    if (!storageKey) return;

    const saved = lsGet(storageKey, {
      completed: [],
      selectedLectureId: null,
      openGroupId: null,
    });

    const completedSet = new Set(saved.completed || []);
    setCompletedLectureIds(completedSet);

    // choose lecture
    const fallback = flattenedLectures.find((l) => l.type === "video") || flattenedLectures[0];
    const validSelected =
      saved.selectedLectureId && flattenedLectures.some((l) => l.id === saved.selectedLectureId)
        ? saved.selectedLectureId
        : fallback?.id || null;

    setSelectedLectureId(validSelected);

    // open correct group
    const lectureObj = flattenedLectures.find((l) => l.id === validSelected);
    const desiredGroup = lectureObj?.groupId || saved.openGroupId || playerGroups[0]?.id || null;
    setOpenGroupId(desiredGroup);
  }, [trackMode, storageKey, flattenedLectures, playerGroups]);

  // ---------- SAVE progress whenever things change ----------
  useEffect(() => {
    if (trackMode !== "player") return;
    if (!storageKey) return;

    lsSet(storageKey, {
      completed: Array.from(completedLectureIds),
      selectedLectureId,
      openGroupId,
    });
  }, [trackMode, storageKey, completedLectureIds, selectedLectureId, openGroupId]);

  // scroll active lecture into view
  useEffect(() => {
    if (trackMode !== "player") return;
    if (!activeLectureRef.current) return;
    activeLectureRef.current.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [trackMode, selectedLectureId, openGroupId]);

  const totalLectures = flattenedLectures.length || 1;
  const playerPercent = Math.round((completedLectureIds.size / totalLectures) * 100);

  const toggleComplete = () => {
    if (!selectedLecture?.id) return;
    setCompletedLectureIds((prev) => {
      const next = new Set(prev);
      if (next.has(selectedLecture.id)) next.delete(selectedLecture.id);
      else next.add(selectedLecture.id);
      return next;
    });
  };

  const goNextLecture = () => {
    if (!selectedLecture?.id) return;
    const idx = flattenedLectures.findIndex((l) => l.id === selectedLecture.id);
    if (idx === -1) return;

    // find next lecture that exists
    const next = flattenedLectures[idx + 1];
    if (!next) return;

    setSelectedLectureId(next.id);
    setOpenGroupId(next.groupId);
  };

  const hasNext = useMemo(() => {
    if (!selectedLecture?.id) return false;
    const idx = flattenedLectures.findIndex((l) => l.id === selectedLecture.id);
    return idx >= 0 && idx < flattenedLectures.length - 1;
  }, [selectedLecture?.id, flattenedLectures]);

  const handleBackInside = () => {
    if (active === "DSA") {
      if (trackMode === "player") {
        setTrackMode("milestone");
        return;
      }
      if (trackMode === "milestone") {
        setDsaTrack(null);
        setTrackMode("select");
        return;
      }
      if (dsaLang) {
        setDsaLang(null);
        setDsaTrack(null);
        setTrackMode("select");
        return;
      }
    }

    setActive(null);
    setDsaLang(null);
    setDsaTrack(null);
    setTrackMode("select");
  };

  const startJourney = () => {
    if (dsaTrack !== "lang") return;
    setTrackMode("player");
  };

  return (
    <div className="coursesPage">
      <style>{`
        /* Base page (same vibe as home) */
        .coursesPage{
          min-height: 100vh;
          padding: 28px;
          color: var(--text, #fff);
          background:
            radial-gradient(900px 520px at 14% 10%, rgba(203,166,247,0.22), transparent 58%),
            radial-gradient(760px 450px at 86% 22%, rgba(137,180,250,0.14), transparent 55%),
            linear-gradient(180deg, rgba(30,30,46,1) 0%, rgba(17,17,27,1) 100%);
        }
        .coursesShell{ max-width: 1200px; margin: 0 auto; }

        .headerRow{
          display:flex; justify-content:space-between; align-items:flex-start;
          gap: 16px; margin-bottom: 18px;
        }
        .kicker{
          display:inline-flex; align-items:center; gap:8px;
          padding: 6px 10px; border-radius: 999px;
          border: 1px solid rgba(203,166,247,0.30);
          background: rgba(203,166,247,0.10);
          font-weight: 900; font-size: 12px; letter-spacing: .4px;
          width: fit-content;
        }
        .h1{ margin: 10px 0 0; font-size: 36px; line-height: 1.1; letter-spacing: .2px; }
        .sub{ margin: 10px 0 0; opacity: .82; line-height: 1.6; max-width: 680px; }

        .btnRow{ display:flex; gap: 10px; align-items:center; }
        .backBtn{
          display:inline-flex; align-items:center; gap:8px;
          padding: 10px 14px; border-radius: 14px;
          border: 1px solid rgba(255,255,255,0.12);
          background: rgba(0,0,0,0.18);
          color: inherit; cursor:pointer; font-weight: 900;
          transition: transform 160ms ease, border 160ms ease, background 160ms ease;
        }
        .backBtn:hover{
          transform: translateY(-1px);
          border-color: rgba(203,166,247,0.35);
          background: rgba(203,166,247,0.08);
        }

        .moduleGrid3{
          display:grid;
          grid-template-columns: repeat(3, minmax(240px, 1fr));
          gap: 14px;
        }
        .grid2{
          margin-top: 16px;
          display:grid;
          grid-template-columns: repeat(2, minmax(240px, 1fr));
          gap: 14px;
        }

        .moduleCard{
          position: relative;
          overflow: hidden;
          text-align: left;
          padding: 18px;
          border-radius: 20px;
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.10);
          box-shadow: 0 16px 45px rgba(0,0,0,0.28);
          transition: transform 220ms ease, border 220ms ease, box-shadow 220ms ease;
          cursor: pointer;
          color: inherit;
        }
        .moduleCard::before{
          content:"";
          position:absolute;
          inset:-2px;
          background: radial-gradient(700px 300px at 18% 0%, rgba(203,166,247,0.28), transparent 62%);
          opacity: 0.65;
          pointer-events:none;
        }
        .moduleCard:hover{
          transform: translateY(-4px);
          border-color: rgba(203,166,247,0.35);
          box-shadow: 0 22px 70px rgba(0,0,0,0.45);
        }

        .cardTop{ display:flex; justify-content:space-between; align-items:center; margin-bottom: 14px; }
        .iconBubble{
          width: 46px; height: 46px; border-radius: 16px;
          display:grid; place-items:center;
          background: rgba(203,166,247,0.12);
          border: 1px solid rgba(203,166,247,0.26);
          box-shadow: 0 12px 30px rgba(203,166,247,0.12);
          font-size: 22px;
        }
        .chip{
          font-size: 11px;
          font-weight: 900;
          padding: 6px 10px;
          border-radius: 999px;
          border: 1px solid rgba(203,166,247,0.35);
          background: rgba(203,166,247,0.10);
          letter-spacing: 0.3px;
        }
        .titleRow{ display:flex; justify-content:space-between; align-items:center; gap: 12px; }
        .cardTitle{ font-size: 18px; font-weight: 950; letter-spacing: .2px; }
        .cardDesc{ margin-top: 10px; opacity: .84; line-height: 1.5; font-size: 13px; }
        .cardFoot{ margin-top: 16px; display:flex; justify-content:space-between; align-items:center; }
        .openText{ font-weight: 950; opacity: .92; }

        .panel{
          padding: 18px;
          border-radius: 20px;
          border: 1px solid rgba(203,166,247,0.22);
          background: rgba(255,255,255,0.05);
          box-shadow: 0 22px 60px rgba(0,0,0,0.40);
          backdrop-filter: blur(10px);
        }
        .panelHead{
          display:flex; justify-content:space-between; align-items:flex-start;
          gap: 16px; padding-bottom: 14px;
          border-bottom: 1px solid rgba(255,255,255,0.08);
        }
        .panelTitle{ font-size: 22px; font-weight: 970; letter-spacing: .2px; }
        .panelSub{ margin-top: 6px; opacity: .82; line-height: 1.5; }

        .milestoneWrap{
          margin-top: 16px;
          border-radius: 18px;
          border: 1px solid rgba(255,255,255,0.10);
          background: rgba(0,0,0,0.14);
          overflow: hidden;
        }
        .milestoneTop{
          padding: 14px 16px;
          border-bottom: 1px solid rgba(255,255,255,0.08);
        }
        .milestoneLabel{
          font-size: 12px;
          font-weight: 900;
          opacity: 0.75;
          letter-spacing: .3px;
        }
        .milestoneTitle{
          margin-top: 6px;
          font-size: 22px;
          font-weight: 950;
          line-height: 1.2;
        }
        .milestoneTitle span{
          font-weight: 900;
          opacity: 0.75;
          font-size: 16px;
        }
        .milestoneBottom{
          padding: 18px 16px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .resumeBtn{
          width: min(520px, 100%);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 14px 18px;
          border-radius: 14px;
          border: 1px solid rgba(203,166,247,0.30);
          background: linear-gradient(180deg, rgba(203,166,247,0.42), rgba(203,166,247,0.16));
          color: inherit;
          font-weight: 950;
          cursor: pointer;
          box-shadow: 0 16px 40px rgba(0,0,0,0.35);
          transition: transform 160ms ease;
        }
        .resumeBtn:hover{ transform: translateY(-1px); }
        .resumeBtn .play{
          width: 34px;
          height: 34px;
          border-radius: 999px;
          display: grid;
          place-items: center;
          background: rgba(255,255,255,0.16);
          border: 1px solid rgba(255,255,255,0.18);
        }

        /* ===== PLAYER (better theme) ===== */
        .playerFrame{
          margin-top: 16px;
          border-radius: 18px;
          overflow: hidden;
          border: 1px solid rgba(255,255,255,0.10);
          background:
            radial-gradient(900px 520px at 18% 0%, rgba(203,166,247,0.18), transparent 55%),
            linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(0,0,0,0.10) 100%);
          box-shadow: 0 26px 90px rgba(0,0,0,0.50);
          backdrop-filter: blur(12px);
        }
        .playerTop{
          height: 74px;
          display:flex;
          align-items:center;
          justify-content:space-between;
          padding: 0 18px;
          border-bottom: 1px solid rgba(255,255,255,0.10);
          background: rgba(0,0,0,0.18);
        }
        .playerTopLeft{
          display:flex;
          align-items:center;
          gap: 10px;
          color: rgba(255,255,255,0.92);
          font-weight: 950;
          font-size: 18px;
        }
        .playerIconBtn{
          width: 44px;
          height: 44px;
          border-radius: 12px;
          border: 1px solid rgba(255,255,255,0.12);
          background: rgba(0,0,0,0.18);
          cursor: pointer;
          display:grid;
          place-items:center;
          color: rgba(255,255,255,0.92);
          transition: transform 150ms ease, border 150ms ease;
        }
        .playerIconBtn:hover{
          transform: translateY(-1px);
          border-color: rgba(203,166,247,0.35);
        }
        .playerTopRight{
          display:flex;
          align-items:center;
          gap: 10px;
          color: rgba(255,255,255,0.82);
          font-weight: 900;
        }

        .playerGrid{
          display:grid;
          grid-template-columns: 340px 1fr;
          min-height: 640px;
        }
        .leftPane{
          background: rgba(0,0,0,0.18);
          border-right: 1px solid rgba(255,255,255,0.10);
          overflow:auto;
        }

        .accGroup{
          background: rgba(255,255,255,0.05);
          border-bottom: 1px solid rgba(255,255,255,0.08);
        }
        .accHead{
          padding: 14px 14px 12px;
          display:flex;
          justify-content:space-between;
          align-items:flex-start;
          cursor:pointer;
          transition: background 180ms ease, border 180ms ease;
        }
        .accHead:hover{ background: rgba(203,166,247,0.08); }
        .accHead.active{ background: rgba(203,166,247,0.10); }

        .accTitle{
          color: rgba(255,255,255,0.92);
          font-weight: 950;
          font-size: 15px;
        }
        .accSub{
          margin-top: 4px;
          font-size: 12px;
          color: rgba(255,255,255,0.65);
          font-weight: 800;
        }
        .accArrow{
          color: rgba(255,255,255,0.60);
          font-size: 22px;
          margin-top: 2px;
        }

        .lecWrap{
          padding: 6px 0 10px;
          background: rgba(0,0,0,0.12);
        }
        .lecItem{
          display:flex;
          align-items:flex-start;
          gap: 12px;
          padding: 12px 14px;
          cursor:pointer;
          transition: background 180ms ease;
        }
        .lecItem:hover{ background: rgba(255,255,255,0.05); }
        .lecItem.active{ background: rgba(203,166,247,0.12); }

        .statusDot{
          width: 26px;
          height: 26px;
          border-radius: 999px;
          display:grid;
          place-items:center;
          margin-top: 2px;
          border: 1px solid rgba(203,166,247,0.22);
          background: rgba(203,166,247,0.10);
          color: rgba(203,166,247,0.95);
          font-size: 14px;
          font-weight: 900;
        }
        .statusDot.done{
          background: rgba(16,185,129,0.12);
          border-color: rgba(16,185,129,0.25);
          color: rgba(16,185,129,0.95);
        }

        .lecTitle{
          font-weight: 950;
          color: rgba(255,255,255,0.92);
          font-size: 14px;
          line-height: 1.2;
        }
        .lecMeta{
          margin-top: 6px;
          color: rgba(255,255,255,0.62);
          font-weight: 800;
          font-size: 12px;
        }

        .rightPane{
          background: rgba(0,0,0,0.10);
          padding: 18px;
        }
        .rightTop{
          display:flex;
          align-items:center;
          justify-content:space-between;
          gap: 12px;
          margin-bottom: 14px;
          flex-wrap: wrap;
        }
        .rightTitle{
          font-weight: 950;
          color: rgba(255,255,255,0.92);
          font-size: 16px;
        }
        .rightControls{
          display:flex;
          align-items:center;
          gap: 10px;
          flex-wrap: wrap;
        }
        .mark{
          display:flex;
          align-items:center;
          gap: 10px;
          font-weight: 900;
          color: rgba(255,255,255,0.70);
          user-select:none;
          padding: 8px 10px;
          border-radius: 12px;
          border: 1px solid rgba(255,255,255,0.10);
          background: rgba(0,0,0,0.12);
        }
        .mark input{ width: 18px; height: 18px; cursor:pointer; }

        .nextBtn{
          display:inline-flex;
          align-items:center;
          gap: 8px;
          padding: 10px 12px;
          border-radius: 12px;
          border: 1px solid rgba(203,166,247,0.25);
          background: rgba(203,166,247,0.12);
          color: rgba(255,255,255,0.92);
          cursor:pointer;
          font-weight: 950;
          transition: transform 160ms ease, opacity 160ms ease;
        }
        .nextBtn:hover{ transform: translateY(-1px); }
        .nextBtn:disabled{
          opacity: 0.45;
          cursor:not-allowed;
          transform: none;
        }

        .video{
          width: 100%;
          aspect-ratio: 16/9;
          border: 0;
          border-radius: 14px;
          background: #000;
          box-shadow: 0 18px 60px rgba(0,0,0,0.35);
        }

        .resourceRow{
          margin-top: 14px;
          display:flex;
          gap: 10px;
          flex-wrap: wrap;
        }
        .resBtn{
          display:inline-flex;
          align-items:center;
          gap: 10px;
          padding: 10px 14px;
          border-radius: 12px;
          border: 1px solid rgba(203,166,247,0.25);
          background: rgba(203,166,247,0.10);
          font-weight: 950;
          color: rgba(255,255,255,0.92);
          text-decoration:none;
        }
        .resBtn:hover{
          background: rgba(203,166,247,0.14);
          border-color: rgba(203,166,247,0.32);
        }

        /* Light mode */
        body.light .coursesPage{
          color: #1C1C2E;
          background:
            radial-gradient(900px 500px at 15% 10%, rgba(79,93,255,0.16), transparent 55%),
            radial-gradient(700px 420px at 85% 20%, rgba(61,209,197,0.10), transparent 55%),
            linear-gradient(180deg, #F4F6FB 0%, #EEF1F8 100%);
        }
        body.light .playerFrame{
          border: 1px solid rgba(20,20,40,0.10);
          background: rgba(255,255,255,0.75);
        }
        body.light .playerTop{
          background: rgba(255,255,255,0.85);
          border-bottom: 1px solid rgba(20,20,40,0.10);
        }
        body.light .playerTopLeft,
        body.light .playerTopRight{
          color: rgba(20,20,40,0.85);
        }
        body.light .leftPane{
          background: rgba(255,255,255,0.80);
          border-right: 1px solid rgba(20,20,40,0.10);
        }
        body.light .accGroup{ background: rgba(255,255,255,0.85); border-bottom: 1px solid rgba(20,20,40,0.08); }
        body.light .accHead:hover{ background: rgba(79,93,255,0.06); }
        body.light .accHead.active{ background: rgba(79,93,255,0.08); }
        body.light .accTitle{ color: rgba(20,20,40,0.88); }
        body.light .accSub{ color: rgba(20,20,40,0.60); }
        body.light .lecWrap{ background: rgba(20,20,40,0.03); }
        body.light .lecTitle{ color: rgba(20,20,40,0.88); }
        body.light .lecMeta{ color: rgba(20,20,40,0.60); }
        body.light .rightPane{ background: rgba(255,255,255,0.65); }
        body.light .rightTitle{ color: rgba(20,20,40,0.88); }
        body.light .mark{
          color: rgba(20,20,40,0.70);
          background: rgba(20,20,40,0.04);
          border: 1px solid rgba(20,20,40,0.10);
        }
        body.light .nextBtn{
          color: rgba(20,20,40,0.88);
          background: rgba(79,93,255,0.10);
          border: 1px solid rgba(79,93,255,0.22);
        }
        body.light .resBtn{
          color: rgba(20,20,40,0.88);
          background: rgba(79,93,255,0.10);
          border: 1px solid rgba(79,93,255,0.22);
        }
      `}</style>

      <div className="coursesShell">
        <div className="headerRow">
          <div>
            <div className="kicker">CodeNest</div>
            <h1 className="h1">Courses</h1>
            <p className="sub">Choose a module and continue learning.</p>
          </div>

          <div className="btnRow">
            {!active && (
              <button className="backBtn" onClick={() => navigate("/")}>
                <i className="bx bx-home" style={{ fontSize: 18 }} />
                Home
              </button>
            )}
            {active && (
              <button className="backBtn" onClick={handleBackInside}>
                <i className="bx bx-left-arrow-alt" style={{ fontSize: 18 }} />
                Back
              </button>
            )}
          </div>
        </div>

        {/* MAIN */}
        {!active ? (
          <div className="moduleGrid3">
            <ModuleCard
              icon="bx bx-code-alt"
              title="DSA"
              desc="Language → Track → Start/Resume Journey"
              tag="CORE"
              progress={0}
              onClick={() => {
                setActive("DSA");
                setDsaLang(null);
                setDsaTrack(null);
                setTrackMode("select");
              }}
            />
            <ModuleCard
              icon="bx bx-brain"
              title="Aptitude"
              desc="Coming next"
              tag="PLACEMENTS"
              progress={0}
              onClick={() => setActive("APTITUDE")}
            />
            <ModuleCard
              icon="bx bx-list-check"
              title="DSA Questions"
              desc="Coming next"
              tag="PRACTICE"
              progress={0}
              onClick={() => setActive("DSA_QUESTIONS")}
            />
          </div>
        ) : (
          <div className="panel">
            <div className="panelHead">
              <div>
                <div className="panelTitle">{active === "DSA" ? "DSA" : active}</div>
                <div className="panelSub">
                  {active === "DSA"
                    ? "Pick language → open a track → Start Journey"
                    : "We’ll build this next."}
                </div>
              </div>
              <ProgressRing value={0} size={66} stroke={8} theme="dark" />
            </div>

            {active === "DSA" && (
              <>
                {!dsaLang && (
                  <div className="grid2">
                    <MiniCard
                      icon="bx bxl-c-plus-plus"
                      title="C++"
                      desc="Select language"
                      chip="LANGUAGE"
                      onClick={() => {
                        setDsaLang("cpp");
                        setDsaTrack(null);
                        setTrackMode("select");
                      }}
                    />
                    <MiniCard
                      icon="bx bxl-java"
                      title="Java"
                      desc="Select language"
                      chip="LANGUAGE"
                      onClick={() => {
                        setDsaLang("java");
                        setDsaTrack(null);
                        setTrackMode("select");
                      }}
                    />
                  </div>
                )}

                {dsaLang && !dsaTrack && (
                  <div className="grid2">
                    <MiniCard
                      icon={dsaLang === "cpp" ? "bx bxl-c-plus-plus" : "bx bxl-java"}
                      title={dsaLang === "cpp" ? "Mastering C++" : "Mastering Java"}
                      desc="Language learning track"
                      chip="TRACK"
                      onClick={() => {
                        setDsaTrack("lang");
                        setTrackMode("milestone");
                      }}
                    />
                    <MiniCard
                      icon="bx bx-sitemap"
                      title="Mastering Data Structures And Algorithms"
                      desc="We’ll add later"
                      chip="TRACK"
                      onClick={() => {
                        setDsaTrack("dsa");
                        setTrackMode("milestone");
                      }}
                    />
                  </div>
                )}

                {/* MILESTONE */}
                {dsaLang && dsaTrack && trackMode === "milestone" && milestone && (
                  <div className="milestoneWrap">
                    <div className="milestoneTop">
                      <div className="milestoneLabel">Milestone</div>
                      <div className="milestoneTitle">
                        {trackTitle}
                        <span>
                          {" "}
                          ({milestone.completed}/{milestone.total} Modules Completed)
                        </span>
                      </div>
                    </div>

                    <div className="milestoneBottom">
                      <button className="resumeBtn" onClick={startJourney}>
                        {milestone.started ? "Resume Journey" : "Start Journey"}
                        <span className="play">
                          <i className="bx bx-play" />
                        </span>
                      </button>
                    </div>
                  </div>
                )}

                {/* PLAYER (opens only after Start Journey) */}
                {dsaLang && dsaTrack === "lang" && trackMode === "player" && (
                  <div className="playerFrame">
                    <div className="playerTop">
                      <div className="playerTopLeft">
                        <button className="playerIconBtn" onClick={() => setTrackMode("milestone")} title="Back">
                          <i className="bx bx-left-arrow-alt" style={{ fontSize: 24 }} />
                        </button>
                        {trackTitle}
                      </div>

                      <div className="playerTopRight">
                        Milestone Progress
                        <ProgressRing value={playerPercent} size={44} stroke={7} theme="dark" />
                      </div>
                    </div>

                    <div className="playerGrid">
                      {/* LEFT ACCORDION */}
                      <div className="leftPane">
                        {playerGroups.map((g) => {
                          const open = g.id === openGroupId;
                          return (
                            <div className="accGroup" key={g.id}>
                              <div
                                className={`accHead ${open ? "active" : ""}`}
                                onClick={() => setOpenGroupId(open ? null : g.id)}
                              >
                                <div>
                                  <div className="accTitle">{g.label}</div>
                                  <div className="accSub">{g.subtitle}</div>
                                </div>
                                <div className="accArrow">
                                  <i className={`bx ${open ? "bx-chevron-up" : "bx-chevron-down"}`} />
                                </div>
                              </div>

                              {open && g.lectures.length > 0 && (
                                <div className="lecWrap">
                                  {g.lectures.map((lec) => {
                                    const isActive = selectedLecture?.id === lec.id;
                                    const done = completedLectureIds.has(lec.id);
                                    return (
                                      <div
                                        key={lec.id}
                                        ref={isActive ? activeLectureRef : null}
                                        className={`lecItem ${isActive ? "active" : ""}`}
                                        onClick={() => setSelectedLectureId(lec.id)}
                                      >
                                        <div className={`statusDot ${done ? "done" : ""}`}>
                                          <i className={`bx ${done ? "bx-check" : "bx-play"}`} />
                                        </div>
                                        <div>
                                          <div className="lecTitle">{lec.title}</div>
                                          <div className="lecMeta">{lec.duration}</div>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}

                              {open && g.lectures.length === 0 && (
                                <div style={{ padding: "12px 14px", color: "rgba(255,255,255,0.65)", fontWeight: 800 }}>
                                  Content coming soon
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {/* RIGHT VIDEO */}
                      <div className="rightPane">
                        <div className="rightTop">
                          <div className="rightTitle">
                            Lecture : {selectedLecture?.title || "Select a lecture"}
                          </div>

                          <div className="rightControls">
                            <button className="nextBtn" onClick={goNextLecture} disabled={!hasNext}>
                              Next Lecture <i className="bx bx-right-arrow-alt" style={{ fontSize: 20 }} />
                            </button>

                            <label className="mark">
                              <input
                                type="checkbox"
                                checked={selectedLecture?.id ? completedLectureIds.has(selectedLecture.id) : false}
                                onChange={toggleComplete}
                              />
                              Mark as complete
                            </label>
                          </div>
                        </div>

                        <iframe
                          className="video"
                          src={selectedLecture?.type === "video" ? selectedLecture.embedUrl : undefined}
                          title={selectedLecture?.title || "video"}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          allowFullScreen
                        />

                        <div className="resourceRow">
                          {(selectedLecture?.resources || []).map((r) => (
                            <a key={r.href} className="resBtn" href={r.href} target="_blank" rel="noreferrer">
                              <i className="bx bxl-visual-studio" style={{ fontSize: 18 }} />
                              {r.label}
                            </a>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {active !== "DSA" && (
              <div style={{ marginTop: 16, opacity: 0.85, fontWeight: 900 }}>
                Coming soon.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
