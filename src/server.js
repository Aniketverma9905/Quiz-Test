const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { CONCEPT_CARD } = require("./conceptCard");
const { createSession, processTurn } = require("./tutorEngine");
const { createAuthStore } = require("./authStore");
const { listPublicQuestions } = require("./questionBank");

// Lightweight .env loader (keeps dependencies zero)
function loadEnv() {
  const envPath = path.join(__dirname, "..", ".env");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const idx = trimmed.indexOf("=");
    if (idx === -1) continue;
    const key = trimmed.slice(0, idx).trim();
    const val = trimmed.slice(idx + 1).trim();
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnv();

const PORT = Number(process.env.PORT || 3000);
const PUBLIC_DIR = path.join(__dirname, "..", "public");
const sessions = new Map();
const authStore = createAuthStore();
const AUTH_COOKIE_NAME = "stepwise_session";

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8"
};

function sendJson(res, status, data, extraHeaders = {}) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", ...extraHeaders });
  res.end(JSON.stringify(data));
}

function parseCookies(req) {
  const header = req.headers.cookie;
  if (!header) return {};
  const out = {};
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    out[key] = decodeURIComponent(val);
  }
  return out;
}

function buildSessionCookie(token, maxAgeSeconds) {
  const parts = [
    `${AUTH_COOKIE_NAME}=${encodeURIComponent(token)}`,
    "HttpOnly",
    "SameSite=Lax",
    "Path=/"
  ];
  if (typeof maxAgeSeconds === "number") {
    parts.push(`Max-Age=${maxAgeSeconds}`);
  }
  return parts.join("; ");
}

function buildClearCookie() {
  return `${AUTH_COOKIE_NAME}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`;
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 100_000) reject(new Error("Payload too large"));
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);

  // Auth API Routes
  if (req.method === "POST" && url.pathname === "/api/auth/register") {
    try {
      const body = await readBody(req);
      const result = authStore.registerUser(body);
      if (!result.ok) {
        return sendJson(res, result.status, {
          error: result.error,
          fieldErrors: result.fieldErrors || {}
        });
      }
      const { token } = authStore.createAuthSession(result.user.id, false);
      return sendJson(
        res,
        201,
        { user: result.user, message: "Account created successfully!" },
        { "Set-Cookie": buildSessionCookie(token) }
      );
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (req.method === "POST" && url.pathname === "/api/auth/login") {
    try {
      const body = await readBody(req);
      const rawName = body.fullName ?? body.name ?? "";
      const fullName = typeof rawName === "string" ? rawName.trim() : "";
      const password = typeof body.password === "string" ? body.password : "";

      const fieldErrors = {};
      if (!fullName) fieldErrors.fullName = "Please enter your name";
      if (!password.trim()) fieldErrors.password = "Please enter your password";

      if (Object.keys(fieldErrors).length > 0) {
        return sendJson(res, 400, {
          error: "Please enter your name and password.",
          fieldErrors
        });
      }

      // Hackathon Demo Mode: accept any non-empty name & password without storing the password
      const { token, user } = authStore.createDemoSession(fullName, false);
      return sendJson(
        res,
        200,
        {
          user,
          demoMode: true,
          message: `Welcome, ${fullName}!`
        },
        { "Set-Cookie": buildSessionCookie(token) }
      );
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (req.method === "POST" && url.pathname === "/api/auth/logout") {
    const cookies = parseCookies(req);
    authStore.destroyAuthSession(cookies[AUTH_COOKIE_NAME]);
    return sendJson(
      res,
      200,
      { ok: true, message: "Logged out successfully." },
      { "Set-Cookie": buildClearCookie() }
    );
  }

  if (req.method === "GET" && url.pathname === "/api/auth/me") {
    const cookies = parseCookies(req);
    const user = authStore.getSessionUser(cookies[AUTH_COOKIE_NAME]);
    if (!user) {
      return sendJson(res, 200, { authenticated: false, user: null });
    }
    return sendJson(res, 200, { authenticated: true, user });
  }

  if (req.method === "GET" && url.pathname === "/api/concept-card") {
    return sendJson(res, 200, {
      title: CONCEPT_CARD.title,
      learningObjective: CONCEPT_CARD.learningObjective,
      learningNotes: CONCEPT_CARD.learningNotes,
      practiceProblem: CONCEPT_CARD.practiceProblem
    });
  }

  if (req.method === "GET" && url.pathname === "/api/questions") {
    return sendJson(res, 200, { questions: listPublicQuestions() });
  }

  if (req.method === "POST" && url.pathname === "/api/session/start") {
    try {
      const body = await readBody(req);
      const session = createSession({ questionId: body.questionId });
      sessions.set(session.id, session);
      return sendJson(res, 200, { session });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (req.method === "POST" && url.pathname === "/api/session/turn") {
    try {
      const body = await readBody(req);
      const session = sessions.get(body.sessionId);
      if (!session) {
        return sendJson(res, 404, { error: "Session not found. Start a new run." });
      }
      const result = await processTurn(session, body.input, { action: body.action });
      return sendJson(res, 200, result);
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // Protected page routes (require valid session cookie; otherwise redirect to /login)
  const cookies = parseCookies(req);
  const currentUser = authStore.getSessionUser(cookies[AUTH_COOKIE_NAME]);

  if (
    req.method === "GET" &&
    (url.pathname === "/" ||
      url.pathname === "/index.html" ||
      url.pathname === "/home" ||
      url.pathname === "/questions" ||
      url.pathname === "/questions.html" ||
      url.pathname === "/learn" ||
      url.pathname === "/learn.html")
  ) {
    if (!currentUser) {
      res.writeHead(302, { Location: "/login" });
      return res.end();
    }
  }

  // Serve static files from public/
  let safePath = url.pathname;
  if (safePath === "/" || safePath === "/home") safePath = "/index.html";
  if (safePath === "/questions") safePath = "/questions.html";
  if (safePath === "/learn") safePath = "/learn.html";
  if (safePath === "/register") safePath = "/register.html";
  if (safePath === "/login") safePath = "/login.html";
  const filePath = path.join(PUBLIC_DIR, path.normalize(safePath));
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end("Forbidden");
  }

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404);
      return res.end("Not Found");
    }
    const ext = path.extname(filePath);
    res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
    res.end(content);
  });
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`AI Learning Companion running at http://localhost:${PORT}`);
  });
}

module.exports = { server };
