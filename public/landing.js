const DEMO_ARRAY = [3, 8, 12, 17, 23, 31, 38, 42, 56];

const navbar = document.getElementById("navbar");
const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");
const navItems = document.querySelectorAll(".nav-link");
const demoArrayEl = document.getElementById("demo-array");
const demoFeedbackEl = document.getElementById("demo-feedback");

// Sticky navbar shadow on scroll
function handleScroll() {
  if (window.scrollY > 12) {
    navbar.classList.add("scrolled");
  } else {
    navbar.classList.remove("scrolled");
  }

  const scrollPos = window.scrollY + 140;
  navItems.forEach((link) => {
    const href = link.getAttribute("href");
    if (!href || !href.startsWith("#")) return;
    const section = document.querySelector(href);
    if (!section) return;

    const top = section.offsetTop;
    const bottom = top + section.offsetHeight;
    if (scrollPos >= top && scrollPos < bottom) {
      link.classList.add("active");
    } else {
      link.classList.remove("active");
    }
  });
}

window.addEventListener("scroll", handleScroll, { passive: true });
handleScroll();

// Mobile navigation toggle
if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

// Scroll reveal animations
const revealEls = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  revealEls.forEach((el) => observer.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("visible"));
}

// Interactive Binary Search Preview (Socratic nudge only, never reveals full solution)
function renderDemoArray() {
  if (!demoArrayEl) return;

  demoArrayEl.innerHTML = DEMO_ARRAY.map(
    (val, idx) => `
      <button
        type="button"
        class="demo-cell"
        data-idx="${idx}"
        data-val="${val}"
        aria-label="Array element ${val} at index ${idx}"
      >
        <div class="demo-cell-val">${val}</div>
        <div class="demo-cell-idx">idx ${idx}</div>
      </button>
    `
  ).join("");

  demoArrayEl.querySelectorAll(".demo-cell").forEach((btn) => {
    btn.addEventListener("click", () => {
      demoArrayEl.querySelectorAll(".demo-cell").forEach((c) => c.classList.remove("selected"));
      btn.classList.add("selected");

      const idx = Number(btn.dataset.idx);
      const val = Number(btn.dataset.val);

      let message = "";
      if (idx === 4) {
        message =
          "Nice instinct — index 4 (23) sits right in the middle! Since 23 < 31, which half can we rule out next? Open the full tutor to trace the remaining steps.";
      } else if (val === 31) {
        message =
          "31 is our target, but Binary Search doesn't know its position in advance. Which index should it inspect first to split the search space in half?";
      } else {
        message = `You picked index ${idx} (${val}). To eliminate half the array in one comparison, which element sits midway between index 0 and index 8?`;
      }

      if (demoFeedbackEl) {
        demoFeedbackEl.textContent = message;
        demoFeedbackEl.classList.remove("hidden");
      }
    });
  });
}

renderDemoArray();

// Check authenticated session for navbar state
async function syncNavbarAuth() {
  try {
    const res = await fetch("/api/auth/me");
    const data = await res.json();
    const userPill = document.getElementById("nav-user-pill");
    const loginLink = document.getElementById("nav-login-link");
    const loginMobile = document.getElementById("nav-login-mobile");
    const logoutBtn = document.getElementById("nav-logout-btn");

    if (data.authenticated && data.user) {
      const displayName = data.user.fullName || data.user.firstName;
      if (userPill) {
        userPill.textContent = `Welcome, ${displayName}!`;
        userPill.classList.remove("hidden");
      }
      if (logoutBtn) {
        logoutBtn.classList.remove("hidden");
        logoutBtn.addEventListener("click", async () => {
          sessionStorage.removeItem("stepwise_student_name");
          await fetch("/api/auth/logout", { method: "POST" });
          window.location.href = "/login";
        });
      }
    }
  } catch {
    // Keep guest navbar state if auth check fails
  }
}

syncNavbarAuth();

// Embedded Student Login & Registration Section
const tabLogin = document.getElementById("tab-login");
const tabRegister = document.getElementById("tab-register");
const panelLogin = document.getElementById("panel-login");
const panelRegister = document.getElementById("panel-register");
const homeAuthBanner = document.getElementById("home-auth-banner");
const homeLoginForm = document.getElementById("home-login-form");
const homeRegisterForm = document.getElementById("home-register-form");
const homeForgotBtn = document.getElementById("home-forgot-btn");
const homeForgotNote = document.getElementById("home-forgot-note");

function setHomeAuthBanner(type, message) {
  if (!homeAuthBanner) return;
  if (!message) {
    homeAuthBanner.className = "form-banner hidden";
    homeAuthBanner.textContent = "";
    return;
  }
  homeAuthBanner.className = `form-banner ${type}`;
  homeAuthBanner.textContent = message;
}

function clearHomeFieldErrors(form) {
  form.querySelectorAll(".auth-field").forEach((el) => el.classList.remove("has-error"));
  form.querySelectorAll(".field-error").forEach((el) => {
    el.textContent = "";
  });
}

function applyHomeFieldErrors(form, fieldErrors = {}) {
  Object.entries(fieldErrors).forEach(([name, msg]) => {
    const errEl = form.querySelector(`[data-error-for="${name}"]`);
    if (errEl) {
      errEl.textContent = msg;
      const fieldEl = errEl.closest(".auth-field");
      if (fieldEl) fieldEl.classList.add("has-error");
    }
  });
}

function switchAuthTab(mode) {
  const isLogin = mode === "login";
  if (tabLogin && tabRegister && panelLogin && panelRegister) {
    tabLogin.classList.toggle("active", isLogin);
    tabLogin.setAttribute("aria-selected", String(isLogin));
    tabRegister.classList.toggle("active", !isLogin);
    tabRegister.setAttribute("aria-selected", String(!isLogin));
    panelLogin.classList.toggle("hidden", !isLogin);
    panelRegister.classList.toggle("hidden", isLogin);
    setHomeAuthBanner("", "");
  }
}

if (tabLogin && tabRegister) {
  tabLogin.addEventListener("click", () => switchAuthTab("login"));
  tabRegister.addEventListener("click", () => switchAuthTab("register"));
}

// Show / Hide Password toggles
document.querySelectorAll("[data-toggle-password]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const targetId = btn.getAttribute("data-toggle-password");
    const input = document.getElementById(targetId);
    if (!input) return;
    const isPassword = input.type === "password";
    input.type = isPassword ? "text" : "password";
    btn.textContent = isPassword ? "Hide" : "Show";
    btn.setAttribute("aria-label", isPassword ? "Hide password" : "Show password");
  });
});

if (homeForgotBtn && homeForgotNote) {
  homeForgotBtn.addEventListener("click", () => {
    homeForgotNote.classList.toggle("hidden");
  });
}

if (homeLoginForm) {
  homeLoginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearHomeFieldErrors(homeLoginForm);
    setHomeAuthBanner("", "");

    const payload = {
      identifier: homeLoginForm.identifier.value.trim(),
      password: homeLoginForm.password.value,
      rememberMe: homeLoginForm.rememberMe.checked
    };

    const clientErrors = {};
    if (!payload.identifier) clientErrors.identifier = "Please enter your Enrollment Number or Email.";
    if (!payload.password) clientErrors.password = "Please enter your password.";

    if (Object.keys(clientErrors).length > 0) {
      applyHomeFieldErrors(homeLoginForm, clientErrors);
      setHomeAuthBanner("error", "Please enter both your identifier and password.");
      return;
    }

    const submitBtn = document.getElementById("home-login-submit");
    submitBtn.disabled = true;
    submitBtn.textContent = "Signing In...";

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (!res.ok) {
        if (data.fieldErrors) applyHomeFieldErrors(homeLoginForm, data.fieldErrors);
        setHomeAuthBanner("error", data.error || "Invalid credentials.");
        submitBtn.disabled = false;
        submitBtn.textContent = "Login";
        return;
      }

      setHomeAuthBanner("success", `Welcome back, ${data.user.firstName}! Redirecting to your learning workspace...`);
      setTimeout(() => {
        window.location.href = "/learn";
      }, 550);
    } catch {
      setHomeAuthBanner("error", "Network error while signing in. Please try again.");
      submitBtn.disabled = false;
      submitBtn.textContent = "Login";
    }
  });
}

if (homeRegisterForm) {
  homeRegisterForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearHomeFieldErrors(homeRegisterForm);
    setHomeAuthBanner("", "");

    const payload = {
      firstName: homeRegisterForm.firstName.value.trim(),
      middleName: homeRegisterForm.middleName.value.trim(),
      lastName: homeRegisterForm.lastName.value.trim(),
      instituteName: homeRegisterForm.instituteName.value.trim(),
      courseName: homeRegisterForm.courseName.value.trim(),
      subject: homeRegisterForm.subject.value.trim(),
      semesterYear: homeRegisterForm.semesterYear.value.trim(),
      rollNumber: homeRegisterForm.rollNumber.value.trim(),
      enrollmentNumber: homeRegisterForm.enrollmentNumber.value.trim(),
      email: homeRegisterForm.email.value.trim(),
      mobileNumber: homeRegisterForm.mobileNumber.value.trim(),
      category: homeRegisterForm.category.value,
      password: homeRegisterForm.password.value,
      confirmPassword: homeRegisterForm.confirmPassword.value,
      agreeTerms: homeRegisterForm.agreeTerms.checked
    };

    const clientErrors = {};
    if (!payload.firstName) clientErrors.firstName = "First name is required.";
    if (!payload.lastName) clientErrors.lastName = "Last name is required.";
    if (!payload.instituteName) clientErrors.instituteName = "Institute name is required.";
    if (!payload.courseName) clientErrors.courseName = "Course / Branch is required.";
    if (!payload.subject) clientErrors.subject = "Subject is required.";
    if (!payload.semesterYear) clientErrors.semesterYear = "Semester / Year is required.";
    if (!payload.rollNumber) clientErrors.rollNumber = "Roll number is required.";
    if (!payload.enrollmentNumber) clientErrors.enrollmentNumber = "Enrollment number is required.";

    if (!payload.email) {
      clientErrors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
      clientErrors.email = "Please enter a valid email address.";
    }

    const digits = payload.mobileNumber.replace(/[\s\-+()]/g, "");
    if (!payload.mobileNumber) {
      clientErrors.mobileNumber = "Mobile number is required.";
    } else if (!/^\d{10,15}$/.test(digits)) {
      clientErrors.mobileNumber = "Mobile number must contain 10 to 15 digits.";
    }

    if (!payload.category) clientErrors.category = "Please select a category.";

    if (!payload.password) {
      clientErrors.password = "Password is required.";
    } else if (payload.password.length < 8) {
      clientErrors.password = "Password must be at least 8 characters long.";
    }

    if (!payload.confirmPassword) {
      clientErrors.confirmPassword = "Please confirm your password.";
    } else if (payload.password !== payload.confirmPassword) {
      clientErrors.confirmPassword = "Passwords do not match.";
    }

    if (!payload.agreeTerms) {
      clientErrors.agreeTerms = "You must agree to the Terms and Conditions.";
    }

    if (Object.keys(clientErrors).length > 0) {
      applyHomeFieldErrors(homeRegisterForm, clientErrors);
      setHomeAuthBanner("error", "Please fix the highlighted fields before creating your account.");
      return;
    }

    const submitBtn = document.getElementById("home-register-submit");
    submitBtn.disabled = true;
    submitBtn.textContent = "Creating Account...";

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (!res.ok) {
        if (data.fieldErrors) applyHomeFieldErrors(homeRegisterForm, data.fieldErrors);
        setHomeAuthBanner("error", data.error || "Unable to create account.");
        submitBtn.disabled = false;
        submitBtn.textContent = "Create Account";
        return;
      }

      setHomeAuthBanner("success", "Account created successfully! Redirecting to your learning workspace...");
      setTimeout(() => {
        window.location.href = "/learn";
      }, 650);
    } catch {
      setHomeAuthBanner("error", "Network error while creating account. Please try again.");
      submitBtn.disabled = false;
      submitBtn.textContent = "Create Account";
    }
  });
}
