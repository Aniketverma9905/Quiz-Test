const ARRAY_DATA = [3, 8, 12, 17, 23, 31, 38, 42, 56];
const TARGET_VAL = 31;
const PROGRESS_KEY = "stepwise_question_progress";
const activeQuestionId = new URLSearchParams(window.location.search).get("question");

let sessionId = null;
let pointerState = { low: 0, high: ARRAY_DATA.length - 1 };

const els = {
  arrayVisual: document.getElementById("array-visual"),
  lowSelect: document.getElementById("low-select"),
  highSelect: document.getElementById("high-select"),
  lowDec: document.getElementById("low-dec"),
  lowInc: document.getElementById("low-inc"),
  highDec: document.getElementById("high-dec"),
  highInc: document.getElementById("high-inc"),
  midReadout: document.getElementById("mid-readout"),
  resetPointersBtn: document.getElementById("reset-pointers-btn"),
  turnCounter: document.getElementById("turn-counter"),
  hintCounter: document.getElementById("hint-counter"),
  clarifyCounter: document.getElementById("clarify-counter"),
  fallbackPill: document.getElementById("fallback-pill"),
  runStatusBadge: document.getElementById("run-status-badge"),
  chatLog: document.getElementById("chat-log"),
  turnForm: document.getElementById("turn-form"),
  learnerInput: document.getElementById("learner-input"),
  submitBtn: document.getElementById("submit-btn"),
  hintBtn: document.getElementById("hint-btn"),
  showSolutionBtn: document.getElementById("show-solution-btn"),
  newRunBtn: document.getElementById("new-run-btn"),
  summaryNewRunBtn: document.getElementById("summary-new-run-btn"),
  summaryCard: document.getElementById("summary-card"),
  understandingBadge: document.getElementById("understanding-badge"),
  summaryExplanation: document.getElementById("summary-explanation"),
  nextStepText: document.getElementById("next-step-text"),
  challengeEyebrow: document.getElementById("challenge-eyebrow"),
  challengeTitle: document.getElementById("challenge-title"),
  challengeSubtitle: document.getElementById("challenge-subtitle")
};

function populatePointerSelects() {
  const optionsHtml = ARRAY_DATA.map(
    (val, idx) => `<option value="${idx}">${idx} (${val})</option>`
  ).join("");
  els.lowSelect.innerHTML = optionsHtml;
  els.highSelect.innerHTML = optionsHtml;
}

function renderArray() {
  const { low, high } = pointerState;
  const hasValidRange = low <= high;
  const mid = hasValidRange ? Math.floor((low + high) / 2) : -1;

  els.lowSelect.value = String(low);
  els.highSelect.value = String(high);

  if (hasValidRange) {
    els.midReadout.textContent = `idx ${mid} (val ${ARRAY_DATA[mid]})`;
  } else {
    els.midReadout.textContent = "low > high (done)";
  }

  els.arrayVisual.innerHTML = ARRAY_DATA.map((val, idx) => {
    const inRange = hasValidRange && idx >= low && idx <= high;
    const isMid = idx === mid;
    const isTarget = val === TARGET_VAL;

    const badges = [];
    if (idx === low) badges.push('<span class="ptr-badge ptr-low" title="low">L</span>');
    if (isMid) badges.push('<span class="ptr-badge ptr-mid" title="mid">M</span>');
    if (idx === high) badges.push('<span class="ptr-badge ptr-high" title="high">H</span>');

    const classes = [
      "array-cell",
      inRange ? "in-range" : "out-of-range",
      isMid ? "is-mid" : "",
      isTarget ? "target-cell" : ""
    ]
      .filter(Boolean)
      .join(" ");

    return `
      <div class="${classes}">
        <div class="cell-pointers">${badges.join("")}</div>
        <div class="cell-val">${val}</div>
        <div class="cell-idx">idx ${idx}</div>
      </div>
    `;
  }).join("");
}

function resetPointers() {
  pointerState = { low: 0, high: ARRAY_DATA.length - 1 };
  renderArray();
}

function updatePointer(key, value) {
  const clamped = Math.max(0, Math.min(ARRAY_DATA.length - 1, value));
  pointerState[key] = clamped;
  renderArray();
}

function appendMessage(role, text, variant = "") {
  const div = document.createElement("div");
  div.className = `msg ${role} ${variant}`.trim();

  const roleEl = document.createElement("div");
  roleEl.className = "msg-role";
  roleEl.textContent = role === "learner" ? "You" : "Stepwise AI Tutor";

  const bodyEl = document.createElement("div");
  bodyEl.className = "msg-body";
  bodyEl.textContent = text;

  div.appendChild(roleEl);
  div.appendChild(bodyEl);
  els.chatLog.appendChild(div);
  els.chatLog.scrollTop = els.chatLog.scrollHeight;
}

function showTypingIndicator() {
  removeTypingIndicator();
  const div = document.createElement("div");
  div.id = "typing-indicator";
  div.className = "msg tutor typing-msg";
  div.innerHTML = `
    <div class="msg-role">Stepwise AI Tutor</div>
    <div class="typing-dots" aria-label="Stepwise AI is thinking">
      <span></span><span></span><span></span>
      <span class="typing-label">Analyzing your reasoning...</span>
    </div>
  `;
  els.chatLog.appendChild(div);
  els.chatLog.scrollTop = els.chatLog.scrollHeight;
}

function removeTypingIndicator() {
  const existing = document.getElementById("typing-indicator");
  if (existing) existing.remove();
}

function updateUIState(session) {
  els.turnCounter.textContent = `${session.turnCount} / 3`;
  els.hintCounter.textContent = `${session.hintCount} / 2`;
  els.clarifyCounter.textContent = `${session.clarificationUsed ? 1 : 0} / 1`;

  if (session.usedFallback) {
    els.fallbackPill.classList.remove("hidden");
  } else {
    els.fallbackPill.classList.add("hidden");
  }

  const maxAllowedHints = session.clarificationUsed ? 1 : 2;
  const hintsExhausted = session.hintCount >= maxAllowedHints;

  if (session.isComplete) {
    els.learnerInput.disabled = true;
    els.submitBtn.disabled = true;
    els.hintBtn.disabled = true;
    els.showSolutionBtn.disabled = true;

    els.runStatusBadge.textContent = "Run Complete";
    els.runStatusBadge.className = "run-status complete";

    els.summaryCard.classList.remove("hidden");
    els.understandingBadge.textContent = session.understandingLabel;
    els.understandingBadge.className = "understanding-badge";

    if (session.understandingLabel === "Demonstrated Understanding") {
      els.understandingBadge.classList.add("demonstrated");
    } else if (session.understandingLabel === "Developing") {
      els.understandingBadge.classList.add("developing");
    } else {
      els.understandingBadge.classList.add("getting-started");
    }

    els.summaryExplanation.textContent = session.summaryExplanation;
    els.nextStepText.textContent = session.nextStepRecommendation;

    if (session.questionId) {
      try {
        const raw = localStorage.getItem(PROGRESS_KEY);
        const progress = raw ? JSON.parse(raw) : {};
        progress[session.questionId] = {
          completed: true,
          understandingLabel: session.understandingLabel,
          updatedAt: new Date().toISOString()
        };
        localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
      } catch {
        // Ignore storage errors
      }
    }
  } else {
    els.learnerInput.disabled = false;
    els.submitBtn.disabled = false;
    els.hintBtn.disabled = hintsExhausted;
    els.showSolutionBtn.disabled = false;

    els.runStatusBadge.textContent = "Session Active";
    els.runStatusBadge.className = "run-status active";
    els.summaryCard.classList.add("hidden");
  }
}

async function startNewRun() {
  const res = await fetch("/api/session/start", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(activeQuestionId ? { questionId: activeQuestionId } : {})
  });
  const data = await res.json();
  sessionId = data.session.id;

  resetPointers();
  els.chatLog.innerHTML = "";

  const q = data.session.questionSet;
  if (q) {
    if (els.challengeEyebrow) {
      els.challengeEyebrow.innerHTML = `<span class="eyebrow-dot" aria-hidden="true"></span> ${q.number} • ${q.difficulty} • Binary Search`;
    }
    if (els.challengeTitle) {
      els.challengeTitle.textContent = q.title;
    }
    if (els.challengeSubtitle) {
      els.challengeSubtitle.textContent = q.question;
    }
    appendMessage(
      "tutor",
      `${q.number} (${q.difficulty}): ${q.question}\n\nShare your reasoning using the array [3, 8, 12, 17, 23, 31, 38, 42, 56] and target 31. You have up to 3 turns.`
    );
  } else {
    appendMessage(
      "tutor",
      "Welcome! Explain step by step how Binary Search locates target 31 in [3, 8, 12, 17, 23, 31, 38, 42, 56]. You have up to 3 turns."
    );
  }

  els.learnerInput.value = "";
  updateUIState(data.session);
}

async function sendTurn(input, action = "answer") {
  els.submitBtn.disabled = true;
  els.hintBtn.disabled = true;
  els.showSolutionBtn.disabled = true;

  let displayInput = input.trim() || "[Empty message]";
  if (action === "show_solution") displayInput = "Show Solution";
  if (action === "hint") displayInput = "Request Progressive Hint";

  appendMessage("learner", displayInput);
  showTypingIndicator();

  try {
    const res = await fetch("/api/session/turn", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId, input, action })
    });
    const data = await res.json();
    removeTypingIndicator();
    if (data.error && !data.session) {
      appendMessage("tutor", data.error);
      return;
    }

    appendMessage("tutor", data.message, data.type || "");
    updateUIState(data.session);
  } catch (err) {
    removeTypingIndicator();
    appendMessage("tutor", "Unable to reach the tutor service. Please try again.");
  } finally {
    if (els.learnerInput && !els.learnerInput.disabled) {
      if (action === "answer") {
        els.learnerInput.value = "";
      }
      els.learnerInput.focus();
    }
  }
}

// Event Listeners
els.lowSelect.addEventListener("change", (e) => updatePointer("low", Number(e.target.value)));
els.highSelect.addEventListener("change", (e) => updatePointer("high", Number(e.target.value)));
els.lowDec.addEventListener("click", () => updatePointer("low", pointerState.low - 1));
els.lowInc.addEventListener("click", () => updatePointer("low", pointerState.low + 1));
els.highDec.addEventListener("click", () => updatePointer("high", pointerState.high - 1));
els.highInc.addEventListener("click", () => updatePointer("high", pointerState.high + 1));
els.resetPointersBtn.addEventListener("click", resetPointers);

els.turnForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  await sendTurn(els.learnerInput.value, "answer");
});

els.learnerInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    if (!els.submitBtn.disabled) {
      els.turnForm.requestSubmit();
    }
  }
});

els.hintBtn.addEventListener("click", async () => {
  await sendTurn("Please give me a progressive hint to trace Binary Search for 31.", "hint");
});

els.showSolutionBtn.addEventListener("click", async () => {
  await sendTurn("", "show_solution");
});

els.newRunBtn.addEventListener("click", startNewRun);
els.summaryNewRunBtn.addEventListener("click", startNewRun);

// Sync authenticated student pill and Logout button
async function syncStudentSession() {
  try {
    const res = await fetch("/api/auth/me");
    const data = await res.json();
    const studentPill = document.getElementById("student-pill");
    const loginNavBtn = document.getElementById("login-nav-btn");
    const logoutBtn = document.getElementById("logout-btn");

    if (data.authenticated && data.user) {
      if (studentPill) {
        studentPill.textContent = data.user.email
          ? `${data.user.firstName} • ${data.user.email}`
          : data.user.fullName || data.user.firstName;
        studentPill.classList.remove("hidden");
      }
      if (loginNavBtn) loginNavBtn.classList.add("hidden");
      if (logoutBtn) {
        logoutBtn.classList.remove("hidden");
        logoutBtn.addEventListener("click", async () => {
          await fetch("/api/auth/logout", { method: "POST" });
          window.location.href = "/login";
        });
      }
    }
  } catch {
    // Keep guest UI if auth check fails
  }
}

// Initialize
populatePointerSelects();
resetPointers();
startNewRun();
syncStudentSession();
