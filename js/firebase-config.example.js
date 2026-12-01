const FIREBASE_CONFIG = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID",
  measurementId: "YOUR_MEASUREMENT_ID"
};

function isFirebaseConfigured() {
  return !!(FIREBASE_CONFIG && FIREBASE_CONFIG.apiKey && !FIREBASE_CONFIG.apiKey.startsWith("YOUR_"));
}

let _firebaseApp = null;

if (isFirebaseConfigured() && typeof firebase !== "undefined") {
  _firebaseApp = firebase.initializeApp(FIREBASE_CONFIG);
}

function firebaseReady() {
  if (!isFirebaseConfigured()) {
    return Promise.reject(new Error("Firebase is not configured. Open js/firebase-config.js and paste your Firebase web app config."));
  }
  if (!_firebaseApp) {
    _firebaseApp = firebase.initializeApp(FIREBASE_CONFIG);
  }
  return Promise.resolve(_firebaseApp);
}

function getAuth() {
  return firebase.auth();
}

function getFirestore() {
  return firebase.firestore();
}
