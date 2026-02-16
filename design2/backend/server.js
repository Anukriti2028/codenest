import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

app.use((req, res, next) => {
  console.log("➡️", req.method, req.url);
  next();
});


// ✅ allow local dev frontends (design2 + mentor-app)
app.use(
  cors({
    origin: ["http://localhost:5173", "http://localhost:5174"],
    methods: ["GET", "POST"],
    credentials: true,
  })
);

const PORT = process.env.PORT || 5000;

/* =========================================================
   ✅ DATABASE (MongoDB + Mongoose) + AUTH (Signup/Login)
   NOTE: Existing code is untouched; only ADDITIONS below.
   ========================================================= */

import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// ✅ Connect DB
async function connectDB() {
  try {
    if (!process.env.MONGO_URI) {
      console.warn(
        "⚠️ MONGO_URI not set in .env. Database will NOT connect until you set it."
      );
      return;
    }
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    console.error("❌ MongoDB connection error:", err.message);
    process.exit(1);
  }
}
connectDB();

// ✅ User Schema (inline so you don't need extra files)
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true }
);

const User = mongoose.models.User || mongoose.model("User", userSchema);

// ✅ JWT helper
function signToken(userId) {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET not set in backend .env");
  }
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

// ✅ SIGNUP: stores user record
app.post("/api/auth/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ ok: false, message: "All fields are required" });
    }

    if (password.length < 6) {
      return res.status(400).json({
        ok: false,
        message: "Password must be at least 6 characters",
      });
    }

    // Ensure DB is connected
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        ok: false,
        message:
          "Database not connected. Please set MONGO_URI and ensure MongoDB is running.",
      });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res
        .status(409)
        .json({ ok: false, message: "Email already registered" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      passwordHash,
    });

    const token = signToken(user._id);

    return res.status(201).json({
      ok: true,
      message: "Signup successful",
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    console.error("signup error:", err);
    return res.status(500).json({ ok: false, message: "Server error" });
  }
});

// ✅ LOGIN: validates against stored record
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ ok: false, message: "Email and password are required" });
    }

    // Ensure DB is connected
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        ok: false,
        message:
          "Database not connected. Please set MONGO_URI and ensure MongoDB is running.",
      });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res
        .status(401)
        .json({ ok: false, message: "Invalid credentials" });
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return res
        .status(401)
        .json({ ok: false, message: "Invalid credentials" });
    }

    const token = signToken(user._id);

    return res.json({
      ok: true,
      message: "Login successful",
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    console.error("login error:", err);
    return res.status(500).json({ ok: false, message: "Server error" });
  }
});

/* ===================== END DATABASE/AUTH ADDITIONS ===================== */

// --------------------
// Health check
// --------------------
app.get("/api/health", (req, res) => {
  res.json({ ok: true, message: "Backend is running" });
});

// ✅ Ping test (proxy check)
app.get("/api/ping", (req, res) => {
  res.json({ ok: true, msg: "pong" });
});

// --------------------
// ✅ Verify reCAPTCHA token (SERVER-SIDE)
// --------------------
app.post("/api/verify-recaptcha", async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ success: false, message: "Missing token" });
    }

    const secret = process.env.RECAPTCHA_SECRET;
    if (!secret) {
      return res.status(500).json({
        success: false,
        message: "RECAPTCHA_SECRET not set in backend .env",
      });
    }

    const params = new URLSearchParams();
    params.append("secret", secret);
    params.append("response", token);

    // Node 18+ has global fetch
    let fetchFn = global.fetch;
    if (!fetchFn) {
      const mod = await import("node-fetch");
      fetchFn = mod.default;
    }

    const googleRes = await fetchFn(
      "https://www.google.com/recaptcha/api/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: params.toString(),
      }
    );

    const data = await googleRes.json();

    if (!data.success) {
      return res.status(401).json({
        success: false,
        message: "reCAPTCHA verification failed",
        errors: data["error-codes"] || [],
      });
    }

    return res.json({ success: true, message: "reCAPTCHA verified" });
  } catch (err) {
    console.error("verify-recaptcha error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// --------------------
// ✅ Study-only gate (so mentor answers only study topics)
// --------------------
function isStudyRelated(text = "") {
  const t = text.toLowerCase();

  const keywords = [
    // Programming / CS
    "c++",
    "cpp",
    "c ",
    "java",
    "python",
    "dsa",
    "algorithm",
    "data structure",
    "array",
    "string",
    "linked list",
    "stack",
    "queue",
    "tree",
    "graph",
    "dp",
    "dynamic programming",
    "recursion",
    "oops",
    "oop",
    "pointer",
    "class",
    "object",
    "compiler",
    "debug",
    "error",
    "time complexity",
    "space complexity",

    // OS / DBMS / CN / COA
    "os",
    "operating system",
    "process",
    "thread",
    "deadlock",
    "scheduling",
    "paging",
    "dbms",
    "sql",
    "normalization",
    "transaction",
    "acid",
    "cn",
    "computer networks",
    "tcp",
    "udp",
    "http",
    "dns",
    "ip",
    "subnet",
    "routing",
    "coa",
    "computer organization",
    "cpu",
    "cache",

    // Web dev / MERN
    "mern",
    "react",
    "node",
    "express",
    "mongodb",
    "api",
    "frontend",
    "backend",
    "javascript",
    "html",
    "css",

    // Placement / interview prep
    "interview",
    "placement",
    "resume",
    "project",
    "system design",

    // Aptitude
    "aptitude",
    "quant",
    "reasoning",
    "probability",
    "permutation",
    "combination",
    "percentage",
    "ratio",
    "profit",
    "loss",
    "time and work",
    "speed",
    "distance",
    "number system",
    "algebra",
    "geometry",
    "logical reasoning",
  ];

  if (keywords.some((k) => t.includes(k))) return true;

  // common study question patterns
  if (
    t.includes("what is") ||
    t.includes("define") ||
    t.includes("explain") ||
    t.includes("difference between") ||
    t.includes("how to") ||
    t.includes("solve")
  ) {
    return true;
  }

  return false;
}

// --------------------
// ✅ AI Mentor using Ollama (local, free)
// --------------------
app.post("/api/mentor", async (req, res) => {
  try {
    const { message, profile } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({ reply: "Please send a valid message string." });
    }

    // Block non-study topics
    if (!isStudyRelated(message)) {
      return res.json({
        reply:
          "I’m a **Study-Only AI Mentor** 🤖📚\n\n" +
          "I can help with B.Tech topics (DSA, OS, DBMS, CN, COA, OOPs, MERN) and Aptitude.\n" +
          "Ask a study question like:\n" +
          "• What is stack?\n" +
          "• Explain deadlock\n" +
          "• Solve: 20% of 150\n",
      });
    }

    const systemPrompt = `
You are CodeNest AI Mentor.
You ONLY answer study-related questions for B.Tech students + aptitude.
If user asks anything outside study/career prep, refuse briefly and redirect.

Answer style:
- Simple explanation (Hinglish allowed).
- Use bullet points & small examples.
- For aptitude: show steps + final answer clearly.
- If definition: definition + key points + example.
- Be accurate and concise.
`;

    const userContent =
      (profile ? `User profile: ${JSON.stringify(profile)}\n\n` : "") + message;

    // ✅ Call Ollama local server
    const ollamaRes = await fetch("http://127.0.0.1:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama3.2:3b", // you already pulled this
        prompt: `${systemPrompt}\n\nUser: ${userContent}\nAssistant:`,
        stream: false,
      }),
    });

    if (!ollamaRes.ok) {
      const errText = await ollamaRes.text();
      return res.status(500).json({
        reply:
          "Ollama is not responding.\n\n" +
          "Fix:\n1) Open Ollama app (must be running)\n2) Run: ollama serve (if needed)\n3) Ensure model exists: ollama list\n\n" +
          `Error: HTTP ${ollamaRes.status}\n${errText}`,
      });
    }

    const data = await ollamaRes.json();

    return res.json({
      reply: data?.response?.trim() || "No response from Ollama.",
    });
  } catch (err) {
    console.error("mentor error:", err);
    return res.status(500).json({
      reply:
        "Mentor failed on backend.\n\n" +
        "Most common fix: Start Ollama (it must run on 127.0.0.1:11434).\n" +
        "Try: ollama list / ollama run llama3.1:8b\n\n" +
        `Error: ${err?.message || err}`,
    });
  }
});

// --------------------
app.listen(PORT, () => {
  console.log(`✅ Backend running on http://localhost:${PORT}`);
});
