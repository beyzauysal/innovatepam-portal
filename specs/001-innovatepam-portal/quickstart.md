# Quickstart: InnovatEPAM Portal

## Overview

This quickstart describes the intended implementation flow for the React + Vite frontend and Node.js + Express backend that power the InnovatEPAM Portal MVP.

## Planned Setup

### Backend

1. Initialize `backend/package.json` and install runtime dependencies: `express`, `mongoose`, `jsonwebtoken`, `bcrypt`, `multer`, `cors`, `dotenv`.
2. Add development tooling suitable for a simple MVP, such as `nodemon`.
3. Create `.env.example` with `PORT`, `MONGODB_URI`, `JWT_SECRET`, and upload-path configuration.
4. Implement `server.js` bootstrap, `app.js` middleware wiring, MongoDB connection config, and modular route registration.

### Frontend

1. Initialize a Vite React application in `frontend/`.
2. Install `react-router-dom`, `axios`, `tailwindcss`, and `recharts`.
3. Configure Tailwind for a clean, minimal UI.
4. Create the route shell and page skeletons for login, register, dashboard, idea listing, idea detail, create idea, and admin evaluation.

## Planned Environment Variables

### Backend `.env`

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/innovatepam_portal
JWT_SECRET=change-me
UPLOAD_DIR=uploads
CLIENT_ORIGIN=http://localhost:5173
```

### Frontend `.env`

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

## Planned Run Commands

### Backend

```bash
cd backend
npm install
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Planned Delivery Order

1. Scaffold backend and frontend structure.
2. Implement auth API, password hashing, JWT issuance, and route guards.
3. Implement submitter idea creation with single-file local upload.
4. Implement scoped list and detail views.
5. Implement admin evaluation workflow.
6. Document manual testing checklist in `PROJECT_SUMMARY.md`.
7. Only after MVP passes manual checks, implement optional search/filter and analytics.

## Manual Validation Targets

1. Register submitter and admin accounts.
2. Log in as both roles and confirm route protection.
3. Submit an idea with one attachment as a submitter.
4. Confirm submitter-only list scoping and idea detail rendering.
5. Evaluate the idea as an admin and verify the submitter sees updated status and feedback.
6. Record exact manual test results in `PROJECT_SUMMARY.md`.

## Notes

- Logout is planned as a frontend token-clearing action because JWT auth is stateless in the MVP.
- Uploaded files remain local for Phase 1 simplicity.
- Search/filter and analytics remain post-MVP bonus scope.