# NextGen Soccer Academy

This ZIP includes a ready-to-deploy React frontend and Node/Express backend for NextGen Soccer Academy.

## What is included
- frontend/: React + Tailwind + booking UI + Firebase auth stubs
- backend/: Node/Express + Stripe + SendGrid + MongoDB (Mongoose)

## Quick start (local)

### Frontend
cd frontend
cp .env.example .env
# edit .env with your keys (VITE_STRIPE_PUBLISHABLE_KEY, VITE_API_BASE, Firebase config)
npm install
npm run start

### Backend
cd backend
cp .env.example .env
# edit .env with your keys (STRIPE_SECRET_KEY, SENDGRID_API_KEY, MONGODB_URI, etc.)
npm install
npm run dev

## Deploy
- Frontend: Vercel (import repo, set environment variables)
- Backend: Render or Railway (connect repo to backend folder, set environment variables)
- Set Stripe webhook to: https://YOUR_BACKEND_URL/api/webhook

If you'd like, I can walk you through connecting this repo to GitHub and deploying step-by-step.
