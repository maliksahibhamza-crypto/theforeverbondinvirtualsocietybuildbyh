// ===============================
// HAZEL — Firebase Login
// ===============================

import { auth } from "./firebase-config.js";

import {
    signInWithEmailAndPassword,
    sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";

// ===============================
// Elements
// ===============================

const $ = (id) => document.getElementById(id);

const loadingScreen = $("loading-screen");
const form = $("loginForm");
const button = $("loginBtn");

const usernameInput = $("username");
const emailInput = $("email");
const password = $("password");

const togglePassword = $("togglePassword");
const forgotPassword = $("forgotPassword");
const rememberMe = $("rememberMe");

// ===============================
// Loading Screen
// ===============================

function hideLoadingScreen() {

    if (!loadingScreen) return;

    loadingScreen.classList.add("hide");

    setTimeout(() => {
        loadingScreen.style.display = "none";
    }, 700);

}

window.addEventListener("load", () => {

    setTimeout(hideLoadingScreen, 1100);

});

// ===============================
// Remember Me
// ===============================

// Save username and email only.
// Never save the password.

try {

    const saved = JSON.parse(
        localStorage.getItem("hazelLoginDetails") || "null"
    );

    if (saved) {

        usernameInput.value = saved.username || "";
        emailInput.value = saved.email || "";

        rememberMe.checked = true;

    }

} catch (error) {

    console.log("Remember Me unavailable.");

}

// ===============================
// Password Visibility
// ===============================

togglePassword.addEventListener("click", () => {

    const isPassword = password.type === "password";

    password.type = isPassword ? "text" : "password";

    togglePassword.innerHTML = isPassword
        ? '<i class="fa-regular fa-eye-slash"></i>'
        : '<i class="fa-regular fa-eye"></i>';

    togglePassword.setAttribute(
        "aria-label",
        isPassword ? "Hide password" : "Show password"
    );

});

// ===============================
// Login Authentication
// ===============================

form.addEventListener("submit", async (e) => {

    e.preventDefault();

    const username = usernameInput.value.trim();
    const email = emailInput.value.trim();
    const pass = password.value;

    if (!username || !email || !pass) {

        alert("Please fill all fields.");
        return;

    }

    button.disabled = true;

    button.innerHTML =
        '<i class="fa-solid fa-spinner fa-spin"></i> Logging in...';

    try {

        // Remember Me functionality

        if (rememberMe.checked) {

            localStorage.setItem(
                "hazelLoginDetails",
                JSON.stringify({
                    username: username,
                    email: email
                })
            );

        } else {

            localStorage.removeItem("hazelLoginDetails");

        }

        // Firebase Authentication

        await signInWithEmailAndPassword(
            auth,
            email,
            pass
        );

        alert("Login Successful!");

        // Redirect after successful login

        window.location.href = "accounts.html";

    } catch (error) {

        const messages = {

            "auth/user-not-found":
                "Account not found.",

            "auth/invalid-credential":
                "Incorrect email or password.",

            "auth/wrong-password":
                "Incorrect password.",

            "auth/invalid-email":
                "Invalid email address.",

            "auth/too-many-requests":
                "Too many attempts. Please try again later."

        };

        alert(
            messages[error.code] ||
            "Login failed. Please try again."
        );

        button.disabled = false;

        button.innerHTML =
            'Login <span aria-hidden="true">→</span>';

    }

});

// ===============================
// Forgot Password
// ===============================

forgotPassword.addEventListener("click", async (e) => {

    e.preventDefault();

    const email = emailInput.value.trim();

    if (!email) {

        alert("Please enter your email address first.");

        emailInput.focus();

        return;

    }

    try {

        await sendPasswordResetEmail(auth, email);

        alert("Password reset email has been sent.");

    } catch (error) {

        alert(error.message);

    }

});

// ===============================
// End of HAZEL Login
// ===============================
