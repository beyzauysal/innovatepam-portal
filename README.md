# InnovatEPAM Portal

Employee innovation management platform for course MVP delivery.

## Project Overview

InnovatEPAM Portal enables submitters to create innovation ideas with a single
attachment and allows admins to review, evaluate, and update idea status.

## MVP Scope (Phase 1)

- User registration, login, and logout
- Role-based access for `submitter` and `admin`
- Idea submission with one attachment
- Idea list and detail views
- Admin evaluation with status updates and feedback

## Bonus Scope (Post-MVP)

- Search and filter for ideas
- Admin dashboard analytics

## Planned Tech Stack

- Frontend: React + Vite, React Router, Axios, Tailwind CSS
- Backend: Node.js, Express.js, MongoDB + Mongoose
- Auth/Security: JWT, bcrypt, role middleware
- Uploads: Multer with local file storage

## Setup Placeholder

Implementation setup steps will be finalized after foundational tasks are
implemented. Expected local workflow:

1. Configure backend and frontend `.env` files from `.env.example` templates.
2. Install dependencies in `backend/` and `frontend/`.
3. Run backend and frontend dev servers.

## Status

This repository currently contains specification, planning, and task artifacts.
Application business logic and UI pages are intentionally not implemented yet.
