const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

const DEFAULT_STORE_PATH = path.join(__dirname, "..", "data", "users.json");
const SESSION_TTL_SHORT_MS = 1000 * 60 * 60 * 12; // 12 hours
const SESSION_TTL_REMEMBER_MS = 1000 * 60 * 60 * 24 * 7; // 7 days
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  if (typeof storedHash !== "string" || !storedHash.includes(":")) return false;
  const [salt, originalHex] = storedHash.split(":");
  if (!salt || !originalHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, "hex");
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

function sanitizeUser(user) {
  const fullName =
    user.fullName ||
    [user.firstName, user.middleName, user.lastName].filter(Boolean).join(" ").trim();
  const firstName = user.firstName || fullName.split(/\s+/)[0] || "Student";

  return {
    id: user.id,
    fullName,
    firstName,
    email: user.email || "",
    createdAt: user.createdAt
  };
}

function validateRegistrationInput(payload = {}) {
  const clean = (val) => (typeof val === "string" ? val.trim() : "");

  const fullName = clean(payload.fullName);
  const email = clean(payload.email).toLowerCase();
  const password = typeof payload.password === "string" ? payload.password : "";
  const confirmPassword = typeof payload.confirmPassword === "string" ? payload.confirmPassword : "";

  const errors = {};

  if (!fullName) {
    errors.fullName = "Full Name is required.";
  }

  if (!email) {
    errors.email = "Email Address is required.";
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = "Please enter a valid Email Address.";
  }

  if (!password) {
    errors.password = "Password is required.";
  } else if (password.length < 8) {
    errors.password = "Password must be at least 8 characters long.";
  }

  if (!confirmPassword) {
    errors.confirmPassword = "Confirm Password is required.";
  } else if (password !== confirmPassword) {
    errors.confirmPassword = "Passwords do not match.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: {
      fullName,
      email,
      password
    }
  };
}

function createAuthStore(storePath = DEFAULT_STORE_PATH) {
  const authSessions = new Map();

  function ensureStoreFile() {
    const dir = path.dirname(storePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (!fs.existsSync(storePath)) {
      fs.writeFileSync(storePath, "[]", "utf8");
    }
  }

  function readUsers() {
    ensureStoreFile();
    try {
      const raw = fs.readFileSync(storePath, "utf8");
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function writeUsers(users) {
    ensureStoreFile();
    fs.writeFileSync(storePath, JSON.stringify(users, null, 2), "utf8");
  }

  function registerUser(payload) {
    const validation = validateRegistrationInput(payload);
    if (!validation.isValid) {
      return { ok: false, status: 400, error: "Please fix the highlighted fields.", fieldErrors: validation.errors };
    }

    const users = readUsers();
    const { data } = validation;

    if (users.some((u) => typeof u.email === "string" && u.email.toLowerCase() === data.email)) {
      return {
        ok: false,
        status: 409,
        error: "An account with this Email Address already exists.",
        fieldErrors: { email: "This Email Address is already registered." }
      };
    }

    const newUser = {
      id: `usr_${crypto.randomUUID()}`,
      fullName: data.fullName,
      firstName: data.fullName.split(/\s+/)[0] || data.fullName,
      email: data.email,
      passwordHash: hashPassword(data.password),
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    writeUsers(users);

    return { ok: true, status: 201, user: sanitizeUser(newUser) };
  }

  function authenticateUser(payload = {}) {
    const email = typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";
    const password = typeof payload.password === "string" ? payload.password : "";

    const fieldErrors = {};
    if (!email) {
      fieldErrors.email = "Email Address is required.";
    } else if (!EMAIL_REGEX.test(email)) {
      fieldErrors.email = "Please enter a valid Email Address.";
    }

    if (!password) {
      fieldErrors.password = "Password is required.";
    }

    if (Object.keys(fieldErrors).length > 0) {
      return { ok: false, status: 400, error: "Please enter a valid Email Address and Password.", fieldErrors };
    }

    const users = readUsers();
    const user = users.find((u) => typeof u.email === "string" && u.email.toLowerCase() === email);

    if (!user || !verifyPassword(password, user.passwordHash)) {
      return {
        ok: false,
        status: 401,
        error: "Invalid Email Address or Password."
      };
    }

    return { ok: true, status: 200, user: sanitizeUser(user) };
  }

  function createAuthSession(userId, rememberMe = false) {
    const token = crypto.randomBytes(32).toString("hex");
    const ttlMs = rememberMe ? SESSION_TTL_REMEMBER_MS : SESSION_TTL_SHORT_MS;
    authSessions.set(token, {
      userId,
      rememberMe: Boolean(rememberMe),
      expiresAt: Date.now() + ttlMs
    });
    return { token, maxAgeSeconds: Math.floor(ttlMs / 1000) };
  }

  function createDemoSession(loginId, rememberMe = false) {
    const cleanId = typeof loginId === "string" ? loginId.trim() : "";
    const token = crypto.randomBytes(32).toString("hex");
    const ttlMs = rememberMe ? SESSION_TTL_REMEMBER_MS : SESSION_TTL_SHORT_MS;
    const demoUser = {
      id: `demo_${crypto.randomUUID()}`,
      fullName: cleanId,
      firstName: cleanId.split(/[\s@]+/)[0] || cleanId,
      loginId: cleanId,
      email: "",
      demoMode: true
    };
    authSessions.set(token, {
      userId: demoUser.id,
      demoUser,
      rememberMe: Boolean(rememberMe),
      expiresAt: Date.now() + ttlMs
    });
    return { token, user: demoUser, maxAgeSeconds: Math.floor(ttlMs / 1000) };
  }

  function getSessionUser(token) {
    if (!token) return null;
    const session = authSessions.get(token);
    if (!session) return null;
    if (Date.now() > session.expiresAt) {
      authSessions.delete(token);
      return null;
    }
    if (session.demoUser) {
      return session.demoUser;
    }
    const users = readUsers();
    const user = users.find((u) => u.id === session.userId);
    return user ? sanitizeUser(user) : null;
  }

  function destroyAuthSession(token) {
    if (token) {
      authSessions.delete(token);
    }
  }

  return {
    registerUser,
    authenticateUser,
    createAuthSession,
    createDemoSession,
    getSessionUser,
    destroyAuthSession
  };
}

module.exports = {
  createAuthStore,
  hashPassword,
  verifyPassword,
  validateRegistrationInput
};
