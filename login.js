
// ===============================
// HAZEL — Firebase Login
// Firebase configuration is imported unchanged.
// ===============================

import { auth } from "./firebase-config.js";

import {
  signInWithEmailAndPassword,
  sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";

// ===============================
// Form Elements
// ===============================

const form = document.getElementById("loginForm");
const button = document.getElementById("loginBtn");

const usernameInput = document.getElementById("username");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

const togglePassword = document.getElementById("togglePassword");
const forgotPassword = document.getElementById("forgotPassword");
const rememberMe = document.getElementById("rememberMe");
const messagePopup = document.getElementById("message-popup");

// ===============================
// Message Popup
// ===============================

function showMessage(message) {
  messagePopup.textContent = message;
  messagePopup.classList.add("show");
}

function hideMessage() {
  messagePopup.classList.remove("show");
  messagePopup.textContent = "";
}

// ===============================
// Remember Me
// Saves username and email only.
// Password is NEVER saved.
// ===============================

try {
  const savedDetails = JSON.parse(
    localStorage.getItem("hazelLoginDetails") || "null"
  );

  if (savedDetails) {
    usernameInput.value = savedDetails.username || "";
    emailInput.value = savedDetails.email || "";
    rememberMe.checked = true;
  }
} catch (error) {
  console.warn("Remember Me storage is unavailable.");
}

// ===============================
// Password Visibility
// ===============================

togglePassword.addEventListener("click", () => {
  const showPassword = passwordInput.type === "password";

  passwordInput.type = showPassword ? "text" : "password";
  togglePassword.textContent = showPassword ? "◎" : "◉";
  togglePassword.setAttribute(
    "aria-label",
    showPassword ? "Hide password" : "Show password"
  );
});

// ===============================
// Login
// ===============================

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideMessage();

  const username = usernameInput.value.trim();
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (!username || !email || !password) {
    showMessage("Please complete all three fields.");
    return;
  }

  button.disabled = true;
  button.textContent = "Logging in...";

  try {
    if (rememberMe.checked) {
      localStorage.setItem(
        "hazelLoginDetails",
        JSON.stringify({ username, email })
      );
    } else {
      localStorage.removeItem("hazelLoginDetails");
    }

    // Same Firebase email/password authentication.
    await signInWithEmailAndPassword(auth, email, password);

    // Redirect after successful login.
    window.location.href = "accounts.html";

  } catch (error) {
    const messages = {
      "auth/user-not-found": "Account not found.",
      "auth/invalid-credential": "Incorrect email or password.",
      "auth/wrong-password": "Incorrect password.",
      "auth/invalid-email": "Please enter a valid email address.",
      "auth/too-many-requests": "Too many attempts. Please try again later.",
      "auth/network-request-failed": "Network error. Check your internet connection."
    };

    showMessage(
      messages[error.code] || "Login failed. Please try again."
    );

    button.disabled = false;
    button.textContent = "Login";
  }
});

// ===============================
// Forgot Password
// ===============================

forgotPassword.addEventListener("click", async (event) => {
  event.preventDefault();
  hideMessage();

  const email = emailInput.value.trim();

  if (!email) {
    showMessage("Please enter your email address first.");
    emailInput.focus();
    return;
  }

  try {
    await sendPasswordResetEmail(auth, email);
    showMessage("Password reset email has been sent.");
  } catch (error) {
    const messages = {
      "auth/invalid-email": "Please enter a valid email address.",
      "auth/user-not-found": "No account was found with this email."
    };

    showMessage(
      messages[error.code] || "Unable to send reset email. Please try again."
    );
  }
});
