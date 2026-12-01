function redirectToLogin() {
  sessionStorage.setItem("returnTo", window.location.href);
  window.location.href = "login.html";
}

function requireAuth() {
  if (!isFirebaseConfigured()) {
    return;
  }
  getAuth().onAuthStateChanged((user) => {
    if (!user) redirectToLogin();
  });
}

function bindLogoutButton(selector) {
  const btn = document.querySelector(selector || ".logout-btn");
  if (btn) {
    btn.addEventListener("click", () => {
      getAuth().signOut().then(() => {
        sessionStorage.removeItem("returnTo");
        window.location.href = "login.html";
      });
    });
  }
}

let _authMode = "signin";

function initLoginPage() {
  const form = document.getElementById("login-form");
  const modeTitle = document.getElementById("mode-title");
  const modeSubtitle = document.getElementById("mode-subtitle");
  const submitBtn = document.getElementById("submit-btn");
  const toggleLink = document.getElementById("toggle-mode");
  const errorBox = document.getElementById("auth-error");
  const googleBtn = document.getElementById("google-btn");
  const facebookBtn = document.getElementById("facebook-btn");
  const forgotLink = document.getElementById("forgot-link");

  if (!form) return;

  if (!isFirebaseConfigured()) {
    showAuthError("Firebase is not configured. Add your config to js/firebase-config.js first.");
  }

  function showAuthError(msg) {
    if (errorBox) {
      errorBox.textContent = msg;
      errorBox.style.display = "block";
    } else {
      alert(msg);
    }
  }

  function hideAuthError() {
    if (errorBox) errorBox.style.display = "none";
  }

  function setMode(mode) {
    _authMode = mode;
    if (mode === "signin") {
      modeTitle.textContent = "Welcome Back";
      modeSubtitle.textContent = "Sign in to continue your journey";
      submitBtn.textContent = "Sign In";
      toggleLink.innerHTML = 'Don\'t have an account? <a href="#" id="toggle-mode-inner">Create one</a>';
    } else {
      modeTitle.textContent = "Create Account";
      modeSubtitle.textContent = "Start planning your dream trip";
      submitBtn.textContent = "Create Account";
      toggleLink.innerHTML = 'Already have an account? <a href="#" id="toggle-mode-inner">Sign in</a>';
    }
    hideAuthError();
    const inner = document.getElementById("toggle-mode-inner");
    if (inner) inner.addEventListener("click", (e) => { e.preventDefault(); setMode(_authMode === "signin" ? "signup" : "signin"); });
  }

  toggleLink.addEventListener("click", (e) => {
    e.preventDefault();
    setMode(_authMode === "signin" ? "signup" : "signin");
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    hideAuthError();
    const email = document.getElementById("user").value.trim();
    const password = document.getElementById("pass").value;

    if (!email || !password) {
      showAuthError("Please enter both email and password.");
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Please wait...";

    try {
      await firebaseReady();
      const auth = getAuth();
      let user;
      if (_authMode === "signin") {
        user = await auth.signInWithEmailAndPassword(email, password);
      } else {
        user = await auth.createUserWithEmailAndPassword(email, password);
      }
      const returnTo = sessionStorage.getItem("returnTo");
      window.location.href = returnTo || "index.html";
    } catch (err) {
      showAuthError(translateAuthError(err));
      submitBtn.disabled = false;
      submitBtn.textContent = _authMode === "signin" ? "Sign In" : "Create Account";
    }
  });

  if (forgotLink) {
    forgotLink.addEventListener("click", async (e) => {
      e.preventDefault();
      const email = document.getElementById("user").value.trim();
      if (!email) {
        showAuthError("Enter your email address first, then click Forgot Password.");
        return;
      }
      try {
        await firebaseReady();
        await getAuth().sendPasswordResetEmail(email);
        showAuthError("Password reset email sent. Check your inbox.");
      } catch (err) {
        showAuthError(translateAuthError(err));
      }
    });
  }

  if (googleBtn) {
    googleBtn.addEventListener("click", () => handlePopupAuth(new firebase.auth.GoogleAuthProvider(), "Google"));
  }
  if (facebookBtn) {
    facebookBtn.addEventListener("click", () => handlePopupAuth(new firebase.auth.FacebookAuthProvider(), "Facebook"));
  }

  setMode("signin");
}

async function handlePopupAuth(provider, name) {
  if (!isFirebaseConfigured()) {
    alert("Firebase is not configured. Add your config to js/firebase-config.js first.");
    return;
  }
  try {
    await firebaseReady();
    await getAuth().signInWithPopup(provider);
    const returnTo = sessionStorage.getItem("returnTo");
    window.location.href = returnTo || "index.html";
  } catch (err) {
    alert(name + " sign-in failed: " + translateAuthError(err));
  }
}

function translateAuthError(err) {
  const code = err.code || "";
  const map = {
    "auth/invalid-email": "That email address is not valid.",
    "auth/user-disabled": "This account has been disabled.",
    "auth/user-not-found": "No account found for that email.",
    "auth/wrong-password": "Incorrect password.",
    "auth/invalid-password": "Password must be at least 6 characters.",
    "auth/email-already-in-use": "An account already exists for that email.",
    "auth/weak-password": "Password is too weak. Use at least 6 characters.",
    "auth/network-request-failed": "Network error. Check your connection.",
    "auth/popup-closed-by-user": "Sign-in popup was closed before finishing."
  };
  return map[code] || (err && err.message ? err.message : "Something went wrong. Please try again.");
}