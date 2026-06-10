# 🎬 Cinemax — Cinema Booking App

Letterboxd-style discovery + BookMyShow-style booking.

---

## Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

---

## Quick Start

### 1. Backend

```bash
cd cinema_app/backend
npm install
```

Edit `.env` — set your `MONGO_URI` (default: `mongodb://127.0.0.1:27017/cinemaDB`)

```bash
npm run seed        # Seeds movies + admin/user accounts
npm run dev         # Starts on http://localhost:5000
```

**Seeded accounts:**
| Role  | Email               | Password  |
|-------|---------------------|-----------|
| Admin | admin@cinema.com    | admin123  |
| User  | user@cinema.com     | user123   |

---

### 2. Frontend

```bash
cd cinema_app/frontend
npm install
npm start           # Starts on http://localhost:3000
```

---

## Features

| Feature | Route |
|---------|-------|
| Home (hero slider + now showing) | `/` |
| 🔍 **Movie Recommendations** (Letterboxd-style) | `/recommendations` |
| Browse all movies with filters | `/movies` |
| Movie detail + showtimes | `/movie/:id` |
| Seat selection | `/movie/:id/seats/:showTimeId` |
| Checkout (Stripe) | `/checkout` |
| My bookings | `/my-bookings` |
| Admin dashboard | `/admin` |

---

## Movie Recommendation Feature

**No login required.** Visit `/recommendations`:

1. Genre pills shown (fetched from DB)
2. Click genres to filter (multi-select)
3. Click **DISCOVER FILMS** to see results
4. Results auto-refresh when you toggle genres
5. Cards show rating badge, genre tags, rank number
6. Click any card → Movie detail + booking

Backend endpoints:
- `GET /api/recommendations?genres=Action,Sci-Fi` — returns ranked movies
- `GET /api/recommendations/genres` — returns all genres in DB

---

## API Health Check

```
GET http://localhost:5000/api/health  →  { "status": "ok" }
```
