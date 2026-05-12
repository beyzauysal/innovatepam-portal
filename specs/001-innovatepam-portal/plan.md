# Implementation Plan: InnovatEPAM Portal

**Branch**: `001-innovatepam-portal-spec` | **Date**: 2026-05-12 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-innovatepam-portal/spec.md`

## Summary

Build a simple course-MVP employee innovation portal with a React + Vite
frontend and a Node.js + Express REST backend backed by MongoDB. Deliver the
core workflow first: authentication, role-based access, submitter idea
creation/viewing, and admin evaluation. Defer search/filter and dashboard
analytics until the MVP flow is stable and manually verifiable.

## Technical Context

**Language/Version**: JavaScript on Node.js 20 LTS for backend and modern ES modules in React 18 + Vite for frontend

**Primary Dependencies**: React, Vite, React Router, Axios, Tailwind CSS, Recharts (bonus only), Express.js, Mongoose, jsonwebtoken, bcrypt, Multer, cors, dotenv

**Storage**: MongoDB for application data and local filesystem storage under backend uploads for one attachment per idea

**Testing**: Manual testing as primary verification, documented in PROJECT_SUMMARY.md; smoke validation of critical auth and idea flows during development

**Target Platform**: Local development on macOS/Windows/Linux with modern desktop browsers consuming a local REST API

**Project Type**: Web application with separate frontend and backend folders

**Performance Goals**: Local UI navigation and standard list/detail API responses should complete within 2 seconds for course-sized datasets

**Constraints**: Keep MVP simple, avoid over-engineering, use JWT auth with role-based protection, store tokens locally on the frontend, support exactly one file upload per idea in Phase 1, no deployment or advanced review workflow

**Scale/Scope**: Course MVP supporting dozens of users and hundreds of ideas, not enterprise-scale throughput or audit requirements

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- Spec-first gate: PASS. Approved specification exists, implementation has not started, and tasks will be generated before implementation begins.
- MVP simplicity gate: PASS. Plan prioritizes auth, idea submission/viewing, and admin evaluation before search/filter and analytics.
- Stack gate: PASS. Design keeps React + Vite, Node.js + Express, MongoDB, JWT, submitter/admin RBAC, and Multer single-file upload constraints intact.
- Validation and error-handling gate: PASS. Frontend and backend validation, authorization guards, and common-case error responses are part of the design scope.
- Testing gate: PASS. Manual testing documentation in PROJECT_SUMMARY.md is planned as the primary acceptance artifact.

## Phase 0 Research

- Finalize JavaScript-first implementation for both frontend and backend to reduce course-MVP complexity.
- Use a role-aware REST API where list endpoints return only the caller's permitted scope.
- Keep logout client-side by clearing local JWT storage because JWT sessions are stateless in the MVP.
- Defer analytics charts and search/filter until the MVP submission-to-evaluation loop is stable.

## Phase 1 Design Decisions

- Model the backend around Express routes, controllers, middleware, models, and config to match the requested modular structure.
- Use a single `Idea` document with embedded attachment metadata and evaluation fields instead of separate review or attachment collections.
- Keep frontend routing page-driven with reusable route guards for authenticated and admin-only pages.
- Expose a minimal REST API surface centered on auth, ideas, evaluation, and optional admin analytics.

## Development Phases

1. Foundation: scaffold frontend/backend apps, environment config, database connection, shared error handling, and routing shells.
2. MVP Auth: implement registration, login, local JWT persistence, logout behavior, protected routes, and role middleware.
3. MVP Idea Submission and Viewing: implement idea creation with one local file upload, scoped list views, and detail page.
4. MVP Admin Evaluation: implement admin list oversight, status updates, feedback editing, and submitter visibility of evaluation results.
5. Validation and Documentation: complete manual testing checklist in PROJECT_SUMMARY.md, polish error handling, and update README.md.
6. Bonus Scope After MVP: add search/filter and admin analytics only after the core workflow passes manual validation.

## Project Structure

### Documentation (this feature)

```text
specs/001-innovatepam-portal/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── rest-api.yaml
└── tasks.md
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── app.js
│   └── server.js
├── uploads/
├── .env.example
└── package.json

frontend/
├── src/
│   ├── api/
│   ├── components/
│   ├── context/
│   ├── layouts/
│   ├── pages/
│   ├── routes/
│   ├── utils/
│   ├── App.jsx
│   └── main.jsx
├── .env.example
└── package.json

docs/
└── manual-testing.md
```

**Structure Decision**: Use a simple two-application web structure with `frontend/` and `backend/` to match the requested stack and repository layout. Keep backend business logic modular inside `backend/src/`, store uploads locally in `backend/uploads/`, and keep frontend page-driven to reflect the MVP flows directly. Track manual validation in `PROJECT_SUMMARY.md` and, if implementation needs a more granular checklist, mirror it in `docs/manual-testing.md`.

## Complexity Tracking

No constitution violations or complexity exceptions are required for this plan.
