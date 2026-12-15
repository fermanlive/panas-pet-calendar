# 🐾 Panas — Calendario para tu Mascota

Aplicación web progresiva (**PWA**) full-stack para el seguimiento de salud, vacunas, alimentación y recordatorios preventivos de tus mascotas.

## 🌐 Entornos de Producción

| Componente | Plataforma | URL |
|---|---|---|
| **Frontend (PWA)** | Cloudflare Pages | `https://panas-pet-calendar.pages.dev` |
| **Backend (REST API)** | Google Cloud Run (`us-central1`) | `https://panas-pet-calendar-api-836752294343.us-central1.run.app` |
| **Base de Datos** | Neon Serverless PostgreSQL | Proyecto `panas-pet-calendar` (`panas_pet_calendar`) |

> Metodología de ramas: **OneFlow** sobre `master`.

---

## 🖥️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | [React 18](https://react.dev/) |
| Build Tool | [Vite](https://vitejs.dev/) |
| Icons | [Lucide React](https://lucide.dev/) |
| Styling | Vanilla CSS (custom design system, glassmorphism) |
| State | React `useState` / `useReducer` |
| Persistence | Browser `localStorage` |
| Typography | [Outfit](https://fonts.google.com/specimen/Outfit) — Google Fonts |
| Dialogs | Native `<dialog>` API with light-dismiss fallback |

---

## ✨ Features

### 🐾 Pet Tracker

#### Pet Management
- ✅ Full CRUD for multiple pets (dogs, cats, etc.)
- ✅ Per-pet info: name, species, breed, date of birth

#### Health & Nutrition Logging
- ✅ **Anti-tick / Anti-flea** treatment logs (date, product, next dose)
- ✅ **Dewormer** treatment logs (date, product, next dose)
- ✅ **Food logs**: brand, type, quantity — with full monthly history
- ✅ **Illness events**: vomiting, diarrhea, general illness, other symptoms
- ✅ **Treatment start/end** logs (vet visits, medications, recovery notes)

#### Calendar View
- ✅ Custom month-view calendar per pet
- ✅ Visual indicators for events on each day
- ✅ Click any day to see the events logged on that date
- ✅ Filter food history and medical history by month

---

### 🚗 Car Tracker

#### Vehicle Management
- ✅ Full CRUD for multiple vehicles
- ✅ Vehicle info: make/model, purchase date, purchase KM, fuel type
- ✅ Current odometer KM tracking

#### Tire Tracking
- ✅ Record tire brand, installation date, and installation KM
- ✅ Track current wear level per tire (Front Left, Front Right, Rear Left, Rear Right)
- ✅ Calculate time and KM on current tires

#### Trip Logger
- ✅ Log trips with: date, distance (km), fuel consumed (liters/gallons), notes
- ✅ Automatically updates vehicle current KM
- ✅ Average fuel consumption stats

#### Oil Change
- ✅ Record last oil change KM and oil change interval
- ✅ Dashboard shows KM remaining until next oil change
- ✅ Color-coded warnings when approaching the limit

#### Expiration Alerts
- ✅ **Vehicle Tax** expiration date — warns **3 months before** expiry with a prominent banner
- ✅ **SOAT** (mandatory vehicle insurance) expiration — warns before expiry
- ✅ Color-coded by urgency (green → yellow → orange → red)

---

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- npm v9+

### Installation & Run

```bash
# Clone the repo
git clone <repo-url>
cd calendar

# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start the dev server
npm run dev
```

The app opens automatically at **http://localhost:5173**

---

## 📁 Project Structure

```
calendar/
├── README.md                    ← You are here
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── index.css            ← Design system & global styles
        ├── App.jsx              ← Root layout, navigation
        └── components/
            ├── Dialog.jsx       ← Accessible native dialog wrapper
            ├── CustomCalendar.jsx ← Month-view calendar with indicators
            ├── PetsTracker.jsx  ← Pets module (CRUD + events + history)
            └── CarsTracker.jsx  ← Cars module (CRUD + trips + alerts)
```

---

## 📝 Notes

- All data is stored in your browser's `localStorage`. Clearing browser storage will reset the app.
- The app is designed for desktop-first use but is responsive on tablets.
- SOAT and Tax reminders are calculated client-side based on the expiration dates you enter.
