# KasiSiap — Student Study Planner & Assignment Tracker

A compact, widget-style student study planner and assignment tracker built with **HTML5, CSS3, and Vanilla JavaScript (ES6+)** using the **MiniDash Design System**, **Bootstrap 5**, and **Chart.js** for **IMS566: Advanced Web Design Development and Content Management (UiTM)**.

KasiSiap runs completely client-side with `localStorage` persistence and deploys directly to **GitHub Pages** with zero build steps.

---

## Code Organisation

```text
KasiSiap/
├── index.html           # Authentication (Login & Register)
├── dashboard.html       # MiniDash 2-column widget dashboard & charts
├── study-plan.html      # Data View 1: Study Plan To-Do list
├── assignments.html     # Data View 2: Assignment Tracker table
├── assets/
│   └── logo.png         # KasiSiap app logo & favicon
├── css/
│   └── styles.css       # MiniDash Design System tokens & components
├── js/
│   ├── data.js          # localStorage store, seed data & analytics helper
│   ├── layout.js        # Shared responsive navbar, footer & toast system
│   ├── auth.js          # Simulated login/register & session guard
│   ├── dashboard.js     # Draggable widgets, tap-to-expand modal & Chart.js
│   ├── study-plan.js    # Study Plan CRUD, filter chips, course filter & search
│   └── assignments.js   # Assignment Tracker CRUD, filters & inline status
└── README.md
```

---

## Design System — MiniDash

- **Palette:** Primary Indigo (`#6366F1`), Secondary Teal (`#14B8A6`), Tertiary/Warning Amber (`#F59E0B`), Canvas `#F3F4F6`, Surface `#FFFFFF`.
- **Typography:** `Inter` (Headlines/Display), `DM Sans` (Body/Captions), `IBM Plex Mono` (Course Codes & Metrics).
- **Layout & Interactions:**
  - Compact 2-column KPI widget grid (max 8 widgets per screen).
  - **Drag-and-drop** KPI widget reordering persisted in `localStorage`.
  - **Tap-to-expand** widget detail modal showing full breakdown on click/Enter.
  - Dark MiniDash toast notifications confirming every action.

---

## Features Included

1. **Authentication (`index.html`, `js/auth.js`)**
   - Login & Register tabs with inline validation and clear error messages.
   - Hardcoded demo account (`2023674252` / `2023674252`) with one-click **Auto-fill**, plus local registration.
2. **Consistent Responsive Navigation (`js/layout.js`)**
   - Shared Bootstrap 5 navbar and footer injected cleanly across all authenticated pages.
3. **MiniDash Dashboard (`dashboard.html`, `js/dashboard.js`)**
   - 4 draggable, expandable KPI widgets (Study Tasks, Progress, Active Due, High Priority).
   - 2 interactive **Chart.js** charts (Workload by Course Bar + Assignment Status Doughnut).
   - Compact Upcoming Assignments and Pending Study Tasks preview lists.
4. **Study Plan To-Do (`study-plan.html`, `js/study-plan.js`)**
   - Full CRUD (Add, Edit modal, Toggle complete, Delete with confirmation).
   - Toggleable filter chips (`All`, `Pending`, `Completed`) + Course dropdown + Search + Reset.
5. **Assignment Tracker (`assignments.html`, `js/assignments.js`)**
   - Full CRUD (Add, Edit modal, Inline status selector, Delete with confirmation).
   - Multi-parameter filters (Status + Priority + Course dropdown + Search + Reset).

---

## Data Model

```mermaid
erDiagram
    USER {
        string username PK
        string password
        string fullName
    }

    STUDY_TASK {
        string id PK
        string title
        string course
        string date
        string duration
        boolean completed
    }

    ASSIGNMENT {
        string id PK
        string title
        string course
        string dueDate
        string priority
        string status
    }

    USER ||--o{ STUDY_TASK : "plans"  }
    USER ||--o{ ASSIGNMENT : "tracks" }
```

---

## Instructions to Test Login

1. Open `index.html` in **Google Chrome** (via Laragon, Live Server, or GitHub Pages).
2. Enter the hardcoded demo credentials (or click **Auto-fill**):
   - **Username:** `2023674252`
   - **Password:** `2023674252`
3. Click **Sign In** to enter the MiniDash Dashboard.
4. Try invalid credentials (e.g., `wrong` / `1234`) to verify error handling, or switch to **Register** to create a new local account.

---

## Frameworks & Libraries Used

- **Bootstrap 5.3.3** (CDN) — Responsive grid, navbar, modals, and toast utilities.
- **Bootstrap Icons 1.11.3** (CDN) — Compact UI icons.
- **Chart.js 4.4.4** (CDN) — Interactive Bar and Doughnut visualisations.
- **Google Fonts** — `Inter`, `DM Sans`, and `IBM Plex Mono`.

---

## Deploying to GitHub Pages

1. Push the project folder to a GitHub repository.
2. Go to **Settings → Pages → Deploy from a branch** → select `main` and `/ (root)` → **Save**.
3. Open `https://<your-username>.github.io/<your-repo-name>/` in Google Chrome.
