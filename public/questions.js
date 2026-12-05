const PROGRESS_KEY = "stepwise_question_progress";

let allQuestions = [];
let activeFilter = "All";
let searchQuery = "";

const els = {
  grid: document.getElementById("questions-grid"),
  emptyState: document.getElementById("empty-state"),
  searchInput: document.getElementById("search-input"),
  filterPills: document.querySelectorAll(".filter-pill"),
  progressFraction: document.getElementById("progress-fraction"),
  progressFill: document.getElementById("progress-fill"),
  progressBarWrap: document.getElementById("progress-bar-wrap"),
  completedCount: document.getElementById("completed-count"),
  pendingCount: document.getElementById("pending-count"),
  masteredCount: document.getElementById("mastered-count"),
  resetProgressBtn: document.getElementById("reset-progress-btn"),
  studentPill: document.getElementById("student-pill"),
  logoutBtn: document.getElementById("logout-btn")
};

function getProgressMap() {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function updateSummaryStats() {
  const progress = getProgressMap();
  const total = allQuestions.length || 20;
  let completed = 0;
  let mastered = 0;

  allQuestions.forEach((q) => {
    const entry = progress[q.id];
    if (entry && entry.completed) {
      completed += 1;
      if (entry.understandingLabel === "Demonstrated Understanding") {
        mastered += 1;
      }
    }
  });

  const pending = Math.max(0, total - completed);
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

  els.progressFraction.textContent = `${completed} / ${total} Completed`;
  els.progressFill.style.width = `${pct}%`;
  els.progressBarWrap.setAttribute("aria-valuenow", String(completed));
  els.completedCount.textContent = String(completed);
  els.pendingCount.textContent = String(pending);
  els.masteredCount.textContent = String(mastered);

  if (completed > 0) {
    els.resetProgressBtn.classList.remove("hidden");
  } else {
    els.resetProgressBtn.classList.add("hidden");
  }
}

function renderQuestions() {
  const progress = getProgressMap();
  const query = searchQuery.trim().toLowerCase();

  const filtered = allQuestions.filter((q) => {
    const matchesDiff = activeFilter === "All" || q.difficulty === activeFilter;
    const matchesSearch =
      !query ||
      q.number.toLowerCase().includes(query) ||
      q.title.toLowerCase().includes(query) ||
      q.question.toLowerCase().includes(query) ||
      q.difficulty.toLowerCase().includes(query);
    return matchesDiff && matchesSearch;
  });

  if (filtered.length === 0) {
    els.grid.innerHTML = "";
    els.emptyState.classList.remove("hidden");
    return;
  }

  els.emptyState.classList.add("hidden");

  els.grid.innerHTML = filtered
    .map((q) => {
      const entry = progress[q.id];
      const isCompleted = Boolean(entry && entry.completed);
      const statusText = isCompleted ? `Completed • ${entry.understandingLabel || "Done"}` : "Pending";
      const btnText = isCompleted ? "↻ Restart Practice" : "Start Practice →";
      const diffClass = q.difficulty.toLowerCase();

      return `
        <article class="q-card" data-question-id="${q.id}">
          <div class="q-card-top">
            <span class="q-number">${q.number}</span>
            <span class="q-diff ${diffClass}">${q.difficulty}</span>
          </div>
          <h2 class="q-title">${q.title}</h2>
          <p class="q-text">${q.question}</p>
          <div class="q-card-footer">
            <span class="q-status ${isCompleted ? "completed" : "pending"}">${statusText}</span>
            <a href="/learn?question=${encodeURIComponent(q.id)}" class="btn ${isCompleted ? "btn-secondary" : "btn-primary"} btn-sm">
              ${btnText}
            </a>
          </div>
        </article>
      `;
    })
    .join("");
}

async function loadQuestions() {
  const res = await fetch("/api/questions");
  const data = await res.json();
  allQuestions = data.questions || [];
  updateSummaryStats();
  renderQuestions();
}

async function syncStudentSession() {
  try {
    const res = await fetch("/api/auth/me");
    const data = await res.json();
    if (data.authenticated && data.user) {
      const displayName = data.user.fullName || data.user.firstName;
      if (els.studentPill) {
        els.studentPill.textContent = `Welcome, ${displayName}!`;
        els.studentPill.classList.remove("hidden");
      }
      if (els.logoutBtn) {
        els.logoutBtn.classList.remove("hidden");
        els.logoutBtn.addEventListener("click", async () => {
          sessionStorage.removeItem("stepwise_student_name");
          await fetch("/api/auth/logout", { method: "POST" });
          window.location.href = "/login";
        });
      }
    }
  } catch {
    // Ignore
  }
}

els.filterPills.forEach((pill) => {
  pill.addEventListener("click", () => {
    els.filterPills.forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
    activeFilter = pill.dataset.filter;
    renderQuestions();
  });
});

els.searchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value;
  renderQuestions();
});

els.resetProgressBtn.addEventListener("click", () => {
  localStorage.removeItem(PROGRESS_KEY);
  updateSummaryStats();
  renderQuestions();
});

loadQuestions();
syncStudentSession();
