# CheckMyReg Frontend

React + Vite + Tailwind CSS frontend for the Russian-Language QR Information Management System.

> **Important Notice**: This application is a **private information portal**, not an official government-issued document or government service. Public document notices are client-configurable and avoid government seals or official state certification claims.

---

## Project Structure

```text
.
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vite.config.js
├── public/
│   └── robots.txt               # Disallows indexing of /ru/, /admin/, /api/
├── src/
│   ├── components/
│   │   ├── admin/               # ProtectedRoute, RecordForm, RecordViewModal, StatusBadge, ConfirmModal
│   │   └── document/            # DocumentView (shared by Public Page, EN Preview, RU Preview)
│   ├── hooks/                   # useAuth, useDocumentMeta
│   ├── i18n/                    # Centralized EN->RU translation dictionary & static Russian labels
│   ├── layouts/                 # AdminLayout
│   ├── pages/
│   │   ├── admin/               # Login, Dashboard, Records, New, Edit, Preview, QR, Settings
│   │   └── public/              # PublicRecordPage (/ru/:uniqueId), PublicErrorPage, PublicLandingPage
│   ├── services/                # Centralized API client, auth, records, settings
│   ├── styles/                  # Tailwind base & document stylesheet
│   └── utils/                   # ru-RU locale date formatters, validation, default portal branding
└── tests/
    ├── document.test.jsx
    └── utils.test.js
```

---

## Features

- **Public Russian-Only Document View (`/ru/:uniqueId`)**:
  - Mobile-first document layout displaying the exact 10 fields with Russian labels, `ru-RU` locale dates, and private portal notices.
  - Sets `<html lang="ru">` and `noindex, nofollow, noarchive, nosnippet` metadata without exposing PII in `<title>` or `<meta>` tags.
  - Optional per-record PIN unlock prompt in Russian.
- **English-Only Single-Admin Dashboard (`/admin/*`)**:
  - `/admin/login`, `/admin/dashboard`, `/admin/records`, `/admin/records/new`, `/admin/records/:id/edit`, `/admin/records/:id/preview`, `/admin/records/:id/qr`, `/admin/settings`.
  - Built-in English-to-Russian dictionary mappings for gender and common citizenship values, preserving original personal names, passport numbers, notification numbers, and dates verbatim, with manual Russian editing for free-text fields (`placeOfBirth`, `residenceAddress`).
  - Dual English and Russian previews rendering the exact `DocumentView` template.
  - Permanent QR code preview, copyable public URL, and PNG/SVG downloads.

---

## Local Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

- In local development, `vite.config.js` proxies `/api` to `http://localhost:5000`, so `VITE_API_BASE_URL=/api` works directly alongside the `checkmyreg-backend` server.
- If your backend runs on a separate domain in production, set `VITE_API_BASE_URL=https://api.yourdomain.com/api` before building.

### 3. Run, Test, and Build

```bash
npm run dev      # Start Vite dev server on http://localhost:5173
npm test         # Run Vitest unit & component tests
npm run build    # Build production static bundle into dist/
```

---

## Production Deployment Notes

- Configure SPA fallback routing on your static host (Vercel / Netlify / Nginx) so `/ru/:uniqueId` and `/admin/*` serve `index.html`.
- If hosting frontend and backend on different top-level domains (e.g., `vercel.app` + `onrender.com`), either proxy `/api/*` through the frontend domain or set `COOKIE_SAME_SITE=none` and `COOKIE_SECURE=true` on the backend.
- After deployment, verify QR scanning on both **iOS Camera** and **Android Camera / Google Lens** against `/ru/:uniqueId`.
