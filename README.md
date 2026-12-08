# OCAI Awards 2026 — Frontend Application

Executive **React 18 + TypeScript + Three.js + Tailwind CSS** client portal for the **OCAI Awards 2026 — Nomination & Management System** by **IdiaOne Events**.

- **Live Frontend (Vercel):** https://ideione-ocai-frontend.vercel.app
- **Live Backend API (Vercel):** https://idiaone-ocai-backend.vercel.app/api/health
- **Backend Repository:** https://github.com/Dejhovathiyan-S/idiaone-ocai-backend.git

---

## Tech Stack
- **Framework & Build:** React 18, TypeScript, Vite 6
- **Styling:** Tailwind CSS (OCAI Royal Plum, Saffron Gold, Ivory & Obsidian design tokens)
- **3D & Scroll Choreography:** Three.js (`@react-three/fiber`, `@react-three/drei`), GSAP (`ScrollTrigger`), Lenis smooth inertial scrolling
- **Utilities & Charts:** Axios, React Router v6, Lucide React, `qrcode` (QR Digital Passes & 2FA TOTP)

---

## Project Structure

```text
frontend/
├── public/
│   ├── ocai-emblem.svg         # Authentic OCAI Golden Heart-Bearer vector emblem
│   └── robots.txt
├── src/
│   ├── components/
│   │   ├── awards/             # 3D-tilt glassmorphic award category cards
│   │   ├── common/             # Navbar, Footer (IdiaOne Partners), CeremonyExperience, LogoMark, StatusBadge
│   │   ├── nomination/         # Live Emerald-Gold Poster Pass + PNG & QR generator
│   │   └── three/              # TrophyStage (3D Golden Heart Statuette) & EngravedTrophyModal
│   ├── context/                # AuthContext (JWT session + 2FA login challenge support)
│   ├── pages/
│   │   ├── LandingPage.tsx     # Public ceremony landing (/)
│   │   ├── HomePage.tsx        # Protected ceremony home (/home)
│   │   ├── AwardsPage.tsx      # Dynamic categories exhibition, search/filter & criteria modal
│   │   ├── NominatePage.tsx    # 4-step wizard, portrait upload, 8-17 guardian section, draft auto-save
│   │   ├── DashboardPage.tsx   # My Nominations, 3D trophy engraving modal & PDF certificate
│   │   ├── VerifyPage.tsx      # Public PII-free verification page (/verify/:nominationId)
│   │   ├── ProfilePage.tsx     # Account details, toggleable Change Password & optional TOTP 2FA
│   │   ├── LoginPage.tsx       # JWT & 2FA verification login
│   │   ├── RegisterPage.tsx    # Zod-validated account registration
│   │   └── AdminPage.tsx       # KPI analytics, Blind Review, Jury Scorecard, Audit Trail, CSV Export, Cmd+K
│   ├── services/api.ts         # Typed Axios client reading import.meta.env.VITE_API_URL
│   └── utils/                  # Print-ready PDF Certificate generator
├── .env.example
├── .env.production             # Production API URL -> https://idiaone-ocai-backend.vercel.app/api
└── vercel.json                 # SPA history fallback rewrites
```

---

## Environment Configuration

| Variable | Value (Local Dev) | Value (Production / Vercel) |
| :--- | :--- | :--- |
| `VITE_API_URL` | `/api` (Vite proxies to `http://localhost:5001`) | `https://idiaone-ocai-backend.vercel.app/api` |

> In local development, Vite's dev proxy (`vite.config.ts`) forwards `/api/*` requests to `http://localhost:5001`. For production builds, `.env.production` and Vercel Environment Variables supply `https://idiaone-ocai-backend.vercel.app/api`.

---

## Installation & Scripts

```bash
# 1. Install dependencies
npm install

# 2. Local development server (connects via Vite /api proxy to backend port 5001)
echo "VITE_API_URL=/api" > .env
npm run dev

# 3. TypeScript validation & production build
npm run typecheck
npm run build

# 4. Preview production bundle locally
npm run preview
```

---

## Demo Credentials (Fictional Seed Data)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@ocaiawards2026.org` | `Admin@2026!` |
| **User (Nominee)** | `user@ocaiawards2026.org` | `User@2026!` |
