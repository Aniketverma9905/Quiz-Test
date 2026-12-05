const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function setBanner(type, message) {
  const banner = document.getElementById("form-banner");
  if (!banner) return;
  if (!message) {
    banner.className = "form-banner hidden";
    banner.textContent = "";
    return;
  }
  banner.className = `form-banner ${type}`;
  banner.textContent = message;
}

function clearFieldErrors(form) {
  form.querySelectorAll(".field").forEach((el) => el.classList.remove("has-error"));
  form.querySelectorAll(".field-error").forEach((el) => {
    el.textContent = "";
  });
}

function applyFieldErrors(form, fieldErrors = {}) {
  Object.entries(fieldErrors).forEach(([name, msg]) => {
    const errEl = form.querySelector(`[data-error-for="${name}"]`);
    if (errEl) {
      errEl.textContent = msg;
      const fieldEl = errEl.closest(".field");
      if (fieldEl) fieldEl.classList.add("has-error");
    }
  });
}

// Show / Hide Password toggles
document.querySelectorAll("[data-toggle-password]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const targetId = btn.getAttribute("data-toggle-password");
    const input = document.getElementById(targetId);
    if (!input) return;
    const isPassword = input.type === "password";
    input.type = isPassword ? "text" : "password";
    if (!btn.querySelector("svg")) {
      btn.textContent = isPassword ? "Hide" : "Show";
    }
    btn.setAttribute("aria-label", isPassword ? "Hide password" : "Show password");
  });
});

// Email-Based 4-Field Registration Form
const registerForm = document.getElementById("register-form");
if (registerForm) {
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearFieldErrors(registerForm);
    setBanner("", "");

    const payload = {
      fullName: registerForm.fullName.value.trim(),
      email: registerForm.email.value.trim(),
      password: registerForm.password.value,
      confirmPassword: registerForm.confirmPassword.value
    };

    const clientErrors = {};
    if (!payload.fullName) clientErrors.fullName = "Full Name is required.";

    if (!payload.email) {
      clientErrors.email = "Email Address is required.";
    } else if (!EMAIL_REGEX.test(payload.email)) {
      clientErrors.email = "Please enter a valid Email Address.";
    }

    if (!payload.password) {
      clientErrors.password = "Password is required.";
    } else if (payload.password.length < 8) {
      clientErrors.password = "Password must be at least 8 characters long.";
    }

    if (!payload.confirmPassword) {
      clientErrors.confirmPassword = "Confirm Password is required.";
    } else if (payload.password !== payload.confirmPassword) {
      clientErrors.confirmPassword = "Passwords do not match.";
    }

    if (Object.keys(clientErrors).length > 0) {
      applyFieldErrors(registerForm, clientErrors);
      setBanner("error", "Please fix the highlighted fields before creating your account.");
      return;
    }

    const submitBtn = document.getElementById("register-submit-btn");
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
        if (data.fieldErrors) applyFieldErrors(registerForm, data.fieldErrors);
        setBanner("error", data.error || "Unable to create account.");
        submitBtn.disabled = false;
        submitBtn.textContent = "Create Account";
        return;
      }

      setBanner("success", "Account created successfully! Redirecting to Home Page...");
      setTimeout(() => {
        window.location.href = "/";
      }, 550);
    } catch {
      setBanner("error", "Network error while creating account. Please try again.");
      submitBtn.disabled = false;
      submitBtn.textContent = "Create Account";
    }
  });
}

// Simple 2-Field Demo Login Form (Your Name + Password -> Continue)
const loginForm = document.getElementById("login-form");

if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearFieldErrors(loginForm);
    setBanner("", "");

    const fullName = loginForm.fullName.value.trim();
    const password = loginForm.password.value;

    const clientErrors = {};
    if (!fullName) clientErrors.fullName = "Please enter your name";
    if (!password.trim()) clientErrors.password = "Please enter your password";

    if (Object.keys(clientErrors).length > 0) {
      applyFieldErrors(loginForm, clientErrors);
      setBanner("error", "Please enter your name and password.");
      return;
    }

    const submitBtn = document.getElementById("login-submit-btn");
    submitBtn.disabled = true;
    submitBtn.textContent = "Continuing...";

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, password })
      });
      const data = await res.json();

      if (!res.ok) {
        if (data.fieldErrors) applyFieldErrors(loginForm, data.fieldErrors);
        setBanner("error", data.error || "Please enter your name and password.");
        submitBtn.disabled = false;
        submitBtn.textContent = "Continue";
        return;
      }

      sessionStorage.setItem("stepwise_student_name", fullName);
      setBanner("success", `Welcome, ${fullName}!`);
      setTimeout(() => {
        window.location.href = "/";
      }, 450);
    } catch {
      setBanner("error", "Network error. Please try again.");
      submitBtn.disabled = false;
      submitBtn.textContent = "Continue";
    }
  });
}
