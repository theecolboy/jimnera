# Jimnera Collection Online Store

A complete fashion eCommerce store built with React + Vite (frontend), Node.js + Express (backend), and MongoDB. Features product management, shopping cart, WhatsApp checkout, and an admin dashboard — all priced in Kenyan Shillings (KSh).

## Live Demo

- **Frontend (Vercel):** https://jimnera.vercel.app *(replace with your Vercel URL)*
- **Backend (Render):** https://jimnera-backend.onrender.com *(replace with your Render URL)*
- **Admin Dashboard:** https://jimnera.vercel.app/admin

> GitHub Pages hosts the static frontend only. For the full stack (backend API + orders + admin), deploy to Vercel + Render using the instructions below.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19 + Vite |
| Styling | CSS |
| Icons | Lucide React |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| Images | Cloudinary (optional) / data URLs |
| Orders | WhatsApp integration |
| Currency | Kenyan Shillings (KSh) |

## Features

### Customer Storefront
- Jumia-style homepage with hero section and service strip
- Product grid with categories (Men, Women, All)
- Search and filter products
- Shopping cart with quantity controls
- Checkout via WhatsApp with order summary
- KSh currency formatting

### Admin Dashboard (`/admin`)
- Secure admin login and registration
- Add, edit, and delete products with photo upload (or camera)
- Product images preview before publishing
- View all customer orders
- Update order status and payment status
- Sales metrics: revenue, orders, low stock alerts
- Password change and account security

## Project Structure

```
Jimnera-Collection/
├── frontend/                 # React + Vite storefront
│   ├── src/
│   │   ├── App.jsx           # Customer storefront
│   │   ├── Admin.jsx         # Admin dashboard
│   │   ├── App.css           # Storefront styles
│   │   ├── Admin.css         # Admin dashboard styles
│   │   ├── index.css         # Global styles
│   │   └── main.jsx          # App entry with routing
│   ├── public/
│   ├── vercel.json           # Vercel deployment config
│   └── package.json
├── backend/                  # Node.js + Express API
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js         # MongoDB connection
│   │   │   └── fallbackStore.js  # Local JSON fallback (no MongoDB)
│   │   ├── middleware/
│   │   │   └── auth.js       # JWT admin auth
│   │   ├── models/
│   │   │   ├── Product.js
│   │   │   ├── Order.js
│   │   │   └── User.js
│   │   ├── routes/
│   │   │   ├── productRoutes.js
│   │   │   ├── orderRoutes.js
│   │   │   └── authRoutes.js
│   │   ├── server.js         # Express app entry
│   │   └── seed.js           # Seed demo products
│   ├── .env                  # Environment variables (not committed)
│   └── package.json
├── .gitignore
├── package.json              # Root scripts
└── README.md
```

## Quick Start (Local Development)

### Prerequisites
- Node.js 20+
- MongoDB Atlas account (optional — app works with local fallback without it)

### Install

```powershell
# From the project root
npm install           # installs root dev runner
npm run install:all   # installs frontend + backend dependencies
```

### Run Both Servers

```powershell
npm run dev
```

This starts:
- **Backend:** http://localhost:5000
- **Frontend:** http://localhost:5173
- **Admin:** http://localhost:5173/admin

### Run Separately

```powershell
# Terminal 1 - Backend
cd backend
npm start

# Terminal 2 - Frontend
cd frontend
npm run dev
```

## Admin Access

1. Open `http://localhost:5173/admin`
2. Click **Create an admin account**
3. Use your email and password
4. Sign in to post products, manage stock, and view orders

**Default test account (if seeded):**
- Email: `kamandestephen31@gmail.com`
- Password: `0123456789`

## Environment Variables

### Backend (`backend/.env`)

```env
PORT=5000
MONGO_URI=mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/jimnera_collection?retryWrites=true&w=majority
JWT_SECRET=your_long_random_secret
WHATSAPP_NUMBER=254701262699
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
FRONTEND_URL=http://localhost:5173
```

### Frontend (`frontend/.env`)

```env
VITE_API_URL=http://localhost:5000
VITE_WHATSAPP_NUMBER=254701262699
```

> `backend/.env` and `frontend/.env` are **not committed** to GitHub. Create them locally before running.

## Deployment

### Option 1: Full Stack (Recommended) — Vercel + Render

**Backend (Render):**
1. Connect GitHub repo `theecolboy/jimnera` to Render
2. Create **Web Service** → Root Directory: `backend`
3. Build Command: `npm install` | Start Command: `npm start`
4. Add env vars: `MONGO_URI`, `JWT_SECRET`, `FRONTEND_URL`, `WHATSAPP_NUMBER`

**Frontend (Vercel):**
1. Import `theecolboy/jimnera` on Vercel
2. Root Directory: `frontend`
3. Build Command: `npm run build` | Output Directory: `dist`
4. Add env var: `VITE_API_URL` = your Render backend URL
5. Update `frontend/vercel.json` with your Render URL

### Option 2: GitHub Pages (Frontend Only)

GitHub Pages can host the static storefront, but the backend API and orders will not work without a separate backend host.

1. In your GitHub repo, go to **Settings → Pages**
2. Source: **GitHub Actions**
3. Add a workflow to build and deploy `frontend/dist`

## Scripts

| Script | Location | Description |
|--------|----------|-------------|
| `npm run dev` | root | Start backend + frontend concurrently |
| `npm run build` | root | Build frontend for production |
| `npm run install:all` | root | Install all dependencies |
| `npm run dev` | backend | Start backend with nodemon |
| `npm start` | backend | Start backend (production) |
| `npm run seed` | backend | Seed demo products to MongoDB |
| `npm run dev` | frontend | Start frontend dev server |
| `npm run build` | frontend | Build frontend for production |
| `npm run preview` | frontend | Preview production build |

## Database Setup (MongoDB Atlas)

1. Create a free cluster at https://www.mongodb.com/cloud/atlas
2. Create a database user and allow network access (`0.0.0.0/0`)
3. Copy your connection string
4. Set it as `MONGO_URI` in `backend/.env`
5. Run `cd backend && npm run seed` to load demo products

## WhatsApp Checkout

Customers complete checkout by sending their order to your WhatsApp number. The message includes:
- Items, quantities, and line totals
- Order total in KSh
- Customer name, phone, and delivery address

The destination number is `VITE_WHATSAPP_NUMBER` in `frontend/.env` (format: `2547XXXXXXXX`, no `+` or spaces; default `254701262699`, which is `0701262699`). It can also be set via the `WHATSAPP_NUMBER` variable in `backend/.env` as a fallback reference.

## License

ISC

---

Built for Jimnera Collection — comfortable everyday essentials, selected with care.