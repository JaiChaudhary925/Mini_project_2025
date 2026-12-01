# TODO

## Done

- [x] Restore missing static assets: `css/style.css`, `js/script.js`, `images/*` (fetched from upstream repo).
- [x] Replace PHP/MySQL backend with Google Firestore (`contact_us.php` removed).
- [x] Replace hardcoded login (`admin`/`1234`) with Firebase Auth (email/password, Google, Facebook).
- [x] Fix login storage mismatch (sessionStorage vs localStorage) — auth is now handled by Firebase `onAuthStateChanged`.
- [x] Render `packages.html` from the Firestore `packages` collection (previously empty).
- [x] Contact form writes to Firestore `messages` collection.
- [x] Price-predictor requests saved to Firestore `custom_requests`.
- [x] Fix duplicate Jaipur package block and placeholder footer links on the home page.
- [x] Add `seed.html` utility to upload package data into Firestore.
- [x] Add `firestore.rules` security rules.
- [x] Rewrite `README.md` with Firebase setup and deployment instructions.

## Remaining (user actions)

- [ ] Create a Firebase project and paste your web app config into `js/firebase-config.js`.
- [ ] Enable Email/Password (and optionally Google/Facebook) sign-in in Firebase Auth.
- [ ] Create the Firestore database and deploy the rules from `firestore.rules`.
- [ ] Run `seed.html` once to upload packages.
- [ ] Open `login.html`, sign in, and validate:
  - [ ] Sign in / sign up / forgot password flows work.
  - [ ] `index.html` redirects to login when signed out, loads once signed in.
  - [ ] `packages.html` shows seeded packages from Firestore.
  - [ ] Contact form saves a document to the `messages` collection.
  - [ ] `customize.html` saves a request to `custom_requests`.
- [ ] Replace placeholder contact info in footers (`contact@travelworld.in`, `+91 9876543210`) and social links (`#`).
- [ ] If wanted, remove the large reference CSVs from the deployed bundle.