# Swachh Netra — Citizen-Centric Waste Collection & Grievance Monitoring System

Frontend web application for **Swachh Netra**, enabling citizens to report waste grievances with GPS & photo proof, municipal administrators to monitor citywide hotspots and assign crews, and field crews to resolve tasks with after-cleanup verification photos.

## Tech Stack

- React + Vite (JavaScript)
- Tailwind CSS (`@tailwindcss/vite`)
- React Router DOM
- Axios (with auth token & error interceptors)
- Leaflet & React Leaflet (OpenStreetMap tiles, no API key required)
- Recharts
- Lucide React icons
- React Hot Toast
- React i18next (English & Kannada)

## Running Locally

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables by copying `.env.example` to `.env`:
   ```env
   VITE_API_URL=http://localhost:8000
   VITE_USE_MOCK=true
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open the URL shown in your terminal (by default `http://localhost:5173`).

### Demo Accounts (Mock Mode)

All three demo accounts use password **`demo1234`**:
- **Citizen:** `citizen@demo.com`
- **Municipal Admin:** `admin@demo.com`
- **Field Crew:** `crew@demo.com`

## Switching from mock to the real backend

1. Ensure your FastAPI + MongoDB backend is running and exposes the endpoints documented in the API contract (including CORS enabled for your Vite origin).
2. Open `.env` in the project root and set:
   ```env
   VITE_API_URL=http://localhost:8000
   VITE_USE_MOCK=false
   ```
   *(Replace `http://localhost:8000` with your deployed backend URL if hosted remotely.)*
3. Restart the Vite dev server (`npm run dev`) or rebuild (`npm run build`).
4. Every module inside `src/api/` automatically routes all calls through the Axios client (`src/api/client.js`) instead of `src/api/mock/`—no other code changes are required, and the `"Demo data"` footer ribbon is automatically hidden.

## Project Structure

- `src/api/` — Axios client + one API module per domain (`auth`, `complaints`, `aiGeo`, `admin`, `crew`, `notifications`, `publicApi`) + `mock/` seed engine
- `src/context/` — `AuthContext` and `NotificationContext`
- `src/components/` — Reusable UI components (`StatusBadge`, `MapPicker`, `Timeline`, `BeforeAfter`, `RatingStars`, `NotificationBell`, `ProtectedRoute`, `Pagination`, `EmptyState`, `Skeletons`)
- `src/layouts/` — `PublicLayout`, `CitizenLayout`, `AdminLayout`, `CrewLayout`
- `src/pages/` — `public/`, `citizen/`, `admin/`, `crew/`, and `shared/ProfilePage.jsx`
- `src/i18n/` — `en.json` and `kn.json`
- `src/utils/` — `statusConfig.js`, `formatDate.js`, `swapCoords.js`
