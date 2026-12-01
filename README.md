# Mapa Abierto

A travel/tour website built with **HTML, CSS, vanilla JavaScript** and **Google Firebase (Firestore + Auth)** as the backend. It is deployable as a static web app on Firebase Hosting, GitHub Pages, Netlify, or any static host.

The frontend is based on the original [Tour-Project](https://github.com/Yash-srivastav16/Tour-Project). The PHP/MySQL contact backend has been replaced with Firestore.

## Tech Stack

- **Frontend:** HTML5, CSS (`css/style.css`), vanilla JS (`js/script.js`, `js/db.js`, `js/auth.js`)
- **Backend:** Firebase Authentication + Cloud Firestore (NoSQL) — no server required
- **Data parsing:** PapaParse (CDN) for CSV seed data
- **Icons/fonts:** Font Awesome, Unicons, Google Fonts (Poppins, Outfit)

## Pages

| Page | Purpose |
| --- | --- |
| `login.html` | Sign in / sign up / forgot password with Firebase Auth (email/password, Google, Facebook) |
| `index.html` | Home page: hero, adventures, popular packages, customize teaser, contact form (saves to Firestore) |
| `packages.html` | All packages, rendered live from the Firestore `packages` collection |
| `customize.html` | Price predictor form; requests are saved to the Firestore `custom_requests` collection |
| `seed.html` | One-time utility to upload package data into Firestore (curated packages + `Delhi_Tour_Packages.csv`) |

All pages except `login.html` require a signed-in user (Firebase auth guard).

## Firestore collections

| Collection | Contents | Read | Write |
| --- | --- | --- | --- |
| `packages` | Tour packages (title, image, priceMin/priceMax, overview, duration, ...) | public | signed-in users |
| `messages` | Contact-form submissions | signed-in users | signed-in users |
| `custom_requests` | Price-predictor requests (stores `uid` of the author) | owner | signed-in users |

## Setup (do this once)

1. **Create a Firebase project** at <https://console.firebase.google.com>.
2. **Register a Web App** in Project Settings → General → Your apps → Web. Copy the `firebaseConfig` values.
3. **Copy `js/firebase-config.example.js` to `js/firebase-config.js`** and replace the `YOUR_*` placeholders with your real config. `js/firebase-config.js` is gitignored - do not commit your real values.
4. **Enable sign-in methods** in Authentication → Sign-in method: add **Email/Password**, and (optionally) **Google** and **Facebook** for social login.
5. **Enable Firestore** in the console (Build → Firestore Database → Create database). Start in **production mode**.
6. **Add security rules.** Open the `firestore.rules` file in this repo and paste its contents into Firestore → Rules. Deploy them.
7. **Seed the data:** deploy or open the site, sign in on `login.html`, then open `seed.html` and click *Seed Both* to upload packages.

> Note for local testing: the site works over `http://localhost` with Live Server. Firebase Auth with Google/Facebook providers requires a domain allowlisted in the console (add `localhost` for local testing).

## Run locally

Use the VS Code Live Server extension (port is set to 5501 in `.vscode/settings.json`) or any static server:

```
npx serve .
```

## Deploy to Firebase Hosting

With the Firebase CLI:

```
npm install -g firebase-tools
firebase login
firebase init hosting     # public directory: "."
firebase deploy --only hosting
```

Or deploy to any static host (Netlify, Vercel, GitHub Pages) — just upload the project root.

## Placeholders to replace before going public

- `contact@travelworld.in`, `+91 9876543210`, and the "Mathura, India" address in footers.
- Social media links in the footer (currently `#`).

## Screenshots

Screenshots of the website (in `screenshots/`):

| | | |
| --- | --- | --- |
| ![Screenshot 1](screenshots/Screenshot%202026-12-02%20013126.png) | ![Screenshot 2](screenshots/Screenshot%202026-12-02%20013145.png) | ![Screenshot 3](screenshots/Screenshot%202026-12-02%20013158.png) |
| ![Screenshot 4](screenshots/Screenshot%202026-12-02%20013218.png) | ![Screenshot 5](screenshots/Screenshot%202026-12-02%20013235.png) | ![Screenshot 6](screenshots/Screenshot%202026-12-02%20013257.png) |
| ![Screenshot 7](screenshots/Screenshot%202026-12-02%20013323.png) | | |

## Reference data (not required for the app)

The large dataset CSVs (`schedules.csv`, `compressed_data.csv.gz`, `reviews.csv`, `calendar.csv`, `listings.csv`, `final_hotel.csv`, `places.csv`, the two Airbnb spreadsheets) are reference data. Only `Delhi_Tour_Packages.csv` is used by the app (via `seed.html`). The rest are too large for in-browser parsing and can be moved to a backend data pipeline or left out of the deployed bundle to keep the site fast.