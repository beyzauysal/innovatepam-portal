# Research: InnovatEPAM Portal

## Decision: Use JavaScript instead of TypeScript for both apps

**Rationale**: The user requested a simple course MVP and did not require TypeScript. Using JavaScript keeps setup, build configuration, and onboarding simpler while still fitting React + Vite and Node.js + Express well.

**Alternatives considered**:
- TypeScript for stricter types: rejected for MVP because it adds setup and migration overhead without being required by the spec.

## Decision: Keep frontend and backend as separate applications in existing top-level folders

**Rationale**: The repository already contains `frontend/` and `backend/` directories, and the architecture requirement explicitly asks for separate folders. This cleanly separates UI and API concerns.

**Alternatives considered**:
- Monolithic single app structure: rejected because it conflicts with the requested architecture and reduces boundary clarity.

## Decision: Use a minimal modular Express structure with direct controller-to-model access

**Rationale**: The backend requirement explicitly calls for `routes`, `controllers`, `models`, `middleware`, and `config`. Keeping controllers close to Mongoose models avoids unnecessary service/repository layers while still organizing the code well.

**Alternatives considered**:
- Add service and repository layers: rejected as unnecessary complexity for a course MVP.

## Decision: Use stateless JWT authentication with local token storage on the frontend

**Rationale**: The requested stack includes JWT and explicitly says to store the JWT locally. This supports simple protected routes and Axios request interception without server-managed sessions.

**Alternatives considered**:
- Cookie-based sessions: rejected because they diverge from the requested JWT-based setup.
- HttpOnly cookie JWT storage: rejected for MVP because the user specifically requested local token storage.

## Decision: Scope idea list responses by authenticated role

**Rationale**: A single list endpoint can remain simple if the backend determines scope from the authenticated user: submitters receive only their own ideas, admins receive all ideas. This preserves RBAC in one obvious API surface.

**Alternatives considered**:
- Separate endpoints for submitter and admin list pages: rejected because it duplicates filtering logic and expands the contract without adding MVP value.

## Decision: Store attachment files locally for Phase 1

**Rationale**: The backend requirements explicitly prefer local file storage for MVP simplicity. Multer can save files into `backend/uploads/` and the API can expose a stable attachment URL or relative path.

**Alternatives considered**:
- Cloud storage or database-stored binaries: rejected as out of scope and unnecessarily complex for the MVP.

## Decision: Keep logout as a client-side token removal action

**Rationale**: JWT auth is stateless in the planned MVP. Clearing the stored token and redirecting to login is enough to terminate access from the client perspective.

**Alternatives considered**:
- Add token blacklist or revocation endpoint: rejected as unnecessary complexity for a local course MVP.

## Decision: Defer search/filter and dashboard analytics until after the MVP workflow passes manual testing

**Rationale**: The constitution requires MVP-first delivery and the user explicitly marks these items as bonus features. Deferring them keeps the implementation focused on the primary submission and evaluation journey.

**Alternatives considered**:
- Build filters and analytics during initial MVP development: rejected because it risks delaying the core workflow.

## Decision: Use manual testing documentation in PROJECT_SUMMARY.md as the primary verification artifact

**Rationale**: The user explicitly allows manual testing and requests a manual testing checklist in `PROJECT_SUMMARY.md`. This aligns with the constitution's testing discipline.

**Alternatives considered**:
- Require a broad automated test suite before MVP completion: rejected because it is not necessary for the requested scope.