
// ===============================
// HAZEL — Firebase Signup
// Firebase configuration remains unchanged.
// ===============================

import { auth, db } from "./firebase-config.js";

import {
  createUserWithEmailAndPassword,
  updateProfile,
  deleteUser
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";

import {
  collection,
  query,
  where,
  getDocs,
  doc,
  setDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

// ===============================
// Elements
// ===============================

const form = document.getElementById("signupForm");

const nameInput = document.getElementById("name");
const usernameInput = document.getElementById("username");
const emailInput = document.getElementById("email");

const passwordInput = document.getElementById("password");
const confirmPasswordInput = document.getElementById("confirmPassword");

const togglePassword = document.getElementById("togglePassword");
const toggleConfirmPassword = document.getElementById("toggleConfirmPassword");

const signupBtn = document.getElementById("signupBtn");
const messageBox = document.getElementById("message");

// ===============================
// Message Functions
// ===============================

function showMessage(message, type = "error") {
  messageBox.textContent = message;
  messageBox.className = `message show ${type}`;
}

function clearMessage() {
  messageBox.textContent = "";
  messageBox.className = "message";
}

// ===============================
// Password Toggles
// ===============================

togglePassword.addEventListener("click", () => {
  const show = passwordInput.type === "password";
  passwordInput.type = show ? "text" : "password";
  togglePassword.textContent = show ? "◎" : "◉";
  togglePassword.setAttribute(
    "aria-label",
    show ? "Hide password" : "Show password"
  );
});

toggleConfirmPassword.addEventListener("click", () => {
  const show = confirmPasswordInput.type === "password";
  confirmPasswordInput.type = show ? "text" : "password";
  toggleConfirmPassword.textContent = show ? "◎" : "◉";
  toggleConfirmPassword.setAttribute(
    "aria-label",
    show ? "Hide confirm password" : "Show confirm password"
  );
});

// ===============================
// Generate Unique HAZEL ID
// ===============================

async function generateUniqueHazelId() {
  for (let attempt = 0; attempt < 10; attempt++) {
    let randomPart;

    if (window.crypto && window.crypto.randomUUID) {
      randomPart = window.crypto.randomUUID()
        .replace(/-/g, "")
        .substring(0, 6)
        .toUpperCase();
    } else {
      randomPart = Math.random()
        .toString(36)
        .substring(2, 8)
        .toUpperCase();
    }

    const hazelId = `HZL-${randomPart}`;
    const usersRef = collection(db, "users");

    const idQuery = query(
      usersRef,
      where("hazelId", "==", hazelId)
    );

    const snapshot = await getDocs(idQuery);

    if (snapshot.empty) return hazelId;
  }

  throw new Error(
    "Could not generate a unique HAZEL ID. Please try again."
  );
}

// ===============================
// Signup
// ===============================

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearMessage();

  const name = nameInput.value.trim();
  const username = usernameInput.value.trim();
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const confirmPassword = confirmPasswordInput.value;

  if (!name || !username || !email || !password || !confirmPassword) {
    showMessage("Please fill all fields.");
    return;
  }

  if (name.length < 2) {
    showMessage("Please enter a valid name.");
    return;
  }

  const usernamePattern = /^[A-Za-z0-9_]{3,20}$/;

  if (!usernamePattern.test(username)) {
    showMessage(
      "Username must be 3–20 characters and can only contain letters, numbers and _."
    );
    return;
  }

  if (password.length < 6) {
    showMessage("Password must be at least 6 characters long.");
    return;
  }

  if (password !== confirmPassword) {
    showMessage("Passwords do not match.");
    return;
  }

  signupBtn.disabled = true;
  signupBtn.textContent = "Creating Account...";

  let createdUser = null;

  try {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

    createdUser = userCredential.user;

    const hazelId = await generateUniqueHazelId();

    await updateProfile(createdUser, {
      displayName: name
    });

    await setDoc(doc(db, "users", createdUser.uid), {
      uid: createdUser.uid,
      name: name,
      username: username,
      usernameLower: username.toLowerCase(),
      hazelId: hazelId,
      createdAt: serverTimestamp()
    });

    showMessage(
      `Account created successfully! Your HAZEL ID is ${hazelId}`,
      "success"
    );

    signupBtn.textContent = "Account Created";

    setTimeout(() => {
      window.location.href = "accounts.html";
    }, 1800);

  } catch (error) {
    console.error(error);

    if (createdUser) {
      try {
        await deleteUser(createdUser);
      } catch (deleteError) {
        console.error("Could not rollback account:", deleteError);
      }
    }

    const messages = {
      "auth/email-already-in-use": "This email is already registered.",
      "auth/invalid-email": "Please enter a valid email address.",
      "auth/weak-password": "Password is too weak. Use at least 6 characters.",
      "auth/password-does-not-meet-requirements":
        "Password does not meet Firebase requirements.",
      "auth/operation-not-allowed":
        "Email/password signup is not enabled in Firebase.",
      "auth/network-request-failed":
        "Network error. Please check your internet connection.",
      "permission-denied":
        "Could not save your profile. Please check Firestore permissions."
    };

    showMessage(
      messages[error.code] || error.message || "Something went wrong."
    );

    signupBtn.disabled = false;
    signupBtn.textContent = "Create Account";
  }
});
