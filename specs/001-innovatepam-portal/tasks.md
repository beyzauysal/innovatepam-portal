# Tasks: InnovatEPAM Portal

**Input**: Design documents from `/specs/001-innovatepam-portal/`

**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/

**Tests**: Manual testing documentation tasks are REQUIRED. Automated tests are optional and not required for this feature.

**Organization**: Tasks are grouped by user story to preserve independently testable increments while keeping MVP work ahead of bonus features.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2)
- Every task includes explicit file paths

## Phase 1: Setup (Project Initialization)

**Purpose**: Establish shared project scaffolding and environment defaults.

- [X] T001 Create root project runbook and scope placeholders in README.md and PROJECT_SUMMARY.md
- [X] T002 Create backend and frontend environment templates in backend/.env.example and frontend/.env.example
- [X] T003 [P] Create backend modular folder placeholders in backend/src/config/.gitkeep, backend/src/controllers/.gitkeep, backend/src/middleware/.gitkeep, backend/src/models/.gitkeep, backend/src/routes/.gitkeep, backend/src/utils/.gitkeep, and backend/uploads/.gitkeep
- [X] T004 [P] Create frontend source folder placeholders in frontend/src/api/.gitkeep, frontend/src/components/.gitkeep, frontend/src/context/.gitkeep, frontend/src/layouts/.gitkeep, frontend/src/pages/.gitkeep, frontend/src/routes/.gitkeep, and frontend/src/utils/.gitkeep

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Complete backend infrastructure and core APIs before frontend feature integration.

**CRITICAL**: No user-story implementation should begin before this phase is complete.

- [X] T005 Initialize backend runtime and scripts in backend/package.json and backend/src/server.js
- [X] T006 Configure Express app middleware pipeline (cors, json parser, static uploads, error handler) in backend/src/app.js
- [X] T007 Configure MongoDB connection and startup environment loading in backend/src/config/database.js and backend/src/config/env.js
- [X] T008 Create shared async and error utilities in backend/src/utils/asyncHandler.js and backend/src/middleware/errorHandler.js
- [X] T009 Create User model with role enum and password hashing support in backend/src/models/User.js
- [X] T010 Implement auth controllers for register and login with bcrypt and JWT issuance in backend/src/controllers/authController.js
- [X] T011 Implement auth routes and request validation middleware wiring in backend/src/routes/authRoutes.js and backend/src/middleware/validateRequest.js
- [X] T012 Implement JWT authentication middleware for protected endpoints in backend/src/middleware/authMiddleware.js
- [X] T013 Implement role-based middleware for admin and submitter access in backend/src/middleware/roleMiddleware.js
- [X] T014 Create Idea model with category/status enums and attachment metadata in backend/src/models/Idea.js
- [X] T015 Configure Multer single-file upload middleware in backend/src/middleware/uploadMiddleware.js
- [X] T016 Implement idea submission endpoint `POST /ideas` with submitter guard in backend/src/controllers/ideaController.js and backend/src/routes/ideaRoutes.js
- [X] T017 Implement idea listing and detail endpoints (`GET /ideas`, `GET /ideas/:ideaId`) with scope checks in backend/src/controllers/ideaController.js and backend/src/routes/ideaRoutes.js
- [X] T018 Implement admin evaluation endpoint `PATCH /ideas/:ideaId/evaluation` in backend/src/controllers/evaluationController.js and backend/src/routes/evaluationRoutes.js
- [X] T019 Add backend validation and consistent error responses for auth, ideas, and evaluation flows in backend/src/middleware/validateRequest.js and backend/src/middleware/errorHandler.js

**Checkpoint**: Backend MVP APIs and middleware are ready for frontend integration.

---

## Phase 3: User Story 1 - Access the Portal by Role (Priority: P1) 🎯 MVP

**Goal**: Users can register, log in, log out, and reach only role-allowed routes.

**Independent Test**: Register one submitter and one admin, log in as each user, verify role-specific route access, and log out.

### Implementation for User Story 1

- [X] T020 [P] [US1] Initialize frontend React app dependencies (React Router, Axios, Tailwind) in frontend/package.json and frontend/src/main.jsx
- [X] T021 [P] [US1] Configure Tailwind and base styles in frontend/tailwind.config.js, frontend/postcss.config.js, and frontend/src/index.css
- [X] T022 [P] [US1] Create Axios API client with auth header interceptor in frontend/src/api/client.js
- [X] T023 [P] [US1] Create auth context and local JWT storage helpers in frontend/src/context/AuthContext.jsx and frontend/src/utils/tokenStorage.js
- [X] T024 [US1] Implement register and login pages with client-side validation in frontend/src/pages/RegisterPage.jsx and frontend/src/pages/LoginPage.jsx
- [X] T025 [US1] Implement protected route and admin route guards in frontend/src/routes/ProtectedRoute.jsx and frontend/src/routes/AdminRoute.jsx
- [X] T026 [US1] Wire auth routes, navigation, and logout flow in frontend/src/App.jsx and frontend/src/layouts/AppLayout.jsx
- [X] T027 [US1] Add frontend auth error-state handling for duplicate email and invalid credentials in frontend/src/pages/RegisterPage.jsx and frontend/src/pages/LoginPage.jsx

**Checkpoint**: Authentication and role-based route protection are functional end-to-end.

---

## Phase 4: User Story 2 - Submit and Track My Ideas (Priority: P1) 🎯 MVP

**Goal**: Submitters can create ideas with one attachment and view scoped lists/details.

**Independent Test**: Log in as submitter, create an idea with required fields and one file, verify list visibility and detail content.

### Implementation for User Story 2

- [X] T028 [P] [US2] Create frontend idea API module for create/list/detail endpoints in frontend/src/api/ideaApi.js
- [X] T029 [US2] Implement create-idea form page with single-file upload and field validation in frontend/src/pages/CreateIdeaPage.jsx
- [X] T030 [US2] Implement idea listing page with scoped rendering for submitter/admin users in frontend/src/pages/IdeaListPage.jsx
- [X] T031 [US2] Implement idea detail page showing title, description, category, attachment, status, feedback, creator, and creation date in frontend/src/pages/IdeaDetailPage.jsx
- [X] T032 [US2] Wire create/list/detail routes and submitter-only create access in frontend/src/App.jsx and frontend/src/routes/ProtectedRoute.jsx
- [X] T033 [US2] Add empty-state and request-error handling on idea list/detail pages in frontend/src/pages/IdeaListPage.jsx and frontend/src/pages/IdeaDetailPage.jsx
- [X] T034 [US2] Align frontend and backend payload mapping for idea endpoints in frontend/src/api/ideaApi.js and backend/src/controllers/ideaController.js

**Checkpoint**: Submitters can submit and track ideas with attachment support.

---

## Phase 5: User Story 3 - Evaluate Submitted Ideas (Priority: P2)

**Goal**: Admins can review ideas, update status, and save feedback that submitters can see.

**Independent Test**: Log in as admin, evaluate an idea, and confirm submitter sees updated status and feedback.

### Implementation for User Story 3

- [X] T035 [P] [US3] Create evaluation API helpers and status validation utilities in frontend/src/api/evaluationApi.js and frontend/src/utils/evaluationValidation.js
- [X] T036 [US3] Implement admin evaluation page with status and feedback form in frontend/src/pages/AdminEvaluationPage.jsx
- [X] T037 [US3] Implement admin dashboard shell page for evaluation workflow entry in frontend/src/pages/DashboardPage.jsx
- [X] T038 [US3] Wire admin evaluation and dashboard routes using admin guard in frontend/src/App.jsx and frontend/src/routes/AdminRoute.jsx
- [X] T039 [US3] Surface evaluated status and feedback refresh behavior on submitter detail page in frontend/src/pages/IdeaDetailPage.jsx and frontend/src/api/ideaApi.js
- [X] T040 [US3] Add evaluation validation and unauthorized error handling in frontend/src/pages/AdminEvaluationPage.jsx and backend/src/controllers/evaluationController.js

**Checkpoint**: Admin evaluation workflow is complete and visible to submitters.

---

## Phase 6: User Story 4 - Search and Filter Ideas (Priority: P3, Bonus)

**Goal**: Users can search and filter visible ideas by text, category, and status.

**Independent Test**: Apply search and filters as submitter and admin and confirm role-scoped, accurate results.

### Implementation for User Story 4

- [X] T041 [US4] Extend `GET /ideas` backend query handling for search, category, and status in backend/src/controllers/ideaController.js
- [X] T042 [P] [US4] Build search and filter UI controls in frontend/src/components/IdeaFilters.jsx and frontend/src/pages/IdeaListPage.jsx
- [X] T043 [US4] Connect filter state to API query parameters in frontend/src/pages/IdeaListPage.jsx and frontend/src/api/ideaApi.js
- [X] T044 [US4] Add invalid-filter and no-result handling in frontend/src/pages/IdeaListPage.jsx and backend/src/middleware/validateRequest.js

**Checkpoint**: Bonus search/filter behavior works without breaking MVP flows.

---

## Phase 7: User Story 5 - View Admin Analytics (Priority: P4, Bonus)

**Goal**: Admins can view total counts, status/category breakdowns, and acceptance rate.

**Independent Test**: Open dashboard as admin and verify chart and metric values match known sample data.

### Implementation for User Story 5

- [X] T045 [US5] Implement admin dashboard aggregation endpoint `GET /admin/dashboard` in backend/src/controllers/dashboardController.js and backend/src/routes/adminRoutes.js
- [X] T046 [P] [US5] Create dashboard analytics API client in frontend/src/api/dashboardApi.js
- [X] T047 [US5] Render status/category charts and acceptance rate with Recharts in frontend/src/pages/DashboardPage.jsx
- [X] T048 [US5] Add dashboard loading/error/fallback states in frontend/src/pages/DashboardPage.jsx

**Checkpoint**: Bonus analytics dashboard is available for admin users.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Finalize documentation, validation evidence, and maintainability.

- [X] T049 Create manual testing checklist for MVP user journeys in PROJECT_SUMMARY.md
- [X] T050 Execute MVP manual test pass and record outcomes in PROJECT_SUMMARY.md
- [X] T051 Execute bonus-feature manual tests (if implemented) and record results in PROJECT_SUMMARY.md
- [X] T052 Update setup/run documentation and scope notes in README.md
- [X] T053 Finalize consistent user-facing error messaging components and API error mapping in frontend/src/components/ErrorBanner.jsx and backend/src/middleware/errorHandler.js

---

## Phase 9: Draft Management (Phase 4 Extension)

**Purpose**: Allow submitters to save, edit, and submit drafts without breaking existing submission and evaluation workflows.

- [X] T054 Add `draft` status and draft-safe backend constraints in backend/src/models/Idea.js, backend/src/controllers/evaluationController.js, and backend/src/controllers/dashboardController.js
- [X] T055 Implement backend draft creation/edit/submit flows for submitters in backend/src/controllers/ideaController.js and backend/src/routes/ideaRoutes.js
- [X] T056 Add frontend API support for save draft and submit draft in frontend/src/api/ideaApi.js
- [X] T057 Update create idea flow with dual actions (Save as Draft / Submit Idea) and draft edit mode in frontend/src/pages/CreateIdeaPage.jsx and frontend/src/App.jsx
- [X] T058 Surface draft visibility and edit entry points for submitters in frontend/src/pages/IdeaListPage.jsx, frontend/src/components/IdeaFilters.jsx, and frontend/src/utils/evaluationValidation.js
- [X] T059 Add draft-specific UX safeguards in idea detail and admin evaluation views in frontend/src/pages/IdeaDetailPage.jsx and frontend/src/pages/AdminEvaluationPage.jsx

---

## Phase 10: Multi-Stage Review (Phase 5 Extension)

**Purpose**: Enable configurable multi-stage review workflow for submitted ideas with stage history tracking while preserving existing status/evaluation workflows.

### Backend Implementation

- [X] T060 Add currentReviewStage enum and reviewStageHistory array fields to Idea model in backend/src/models/Idea.js
- [X] T061 Implement moveToNextStage controller for advancing submitted ideas through stages in backend/src/controllers/ideaController.js
- [X] T062 Wire PATCH /ideas/:ideaId/review route with requireAuth guard in backend/src/routes/ideaRoutes.js
- [X] T063 Update evaluationController to block evaluation of ideas not at final stage in backend/src/controllers/evaluationController.js
- [X] T064 Add REVIEW_STAGES constants to backend/src/utils/ for stage definitions and transitions

### Frontend Implementation

- [X] T065 Add review stage constants and utilities in frontend/src/utils/evaluationValidation.js
- [X] T066 Create moveToNextStageRequest API client method in frontend/src/api/ideaApi.js
- [X] T067 Add stage history display component for idea detail page in frontend/src/pages/IdeaDetailPage.jsx
- [X] T068 Update admin evaluation page with current stage display and "Move to Next Stage" button in frontend/src/pages/AdminEvaluationPage.jsx
- [X] T069 Add stage-specific comment input and form handling for stage transitions in frontend/src/pages/AdminEvaluationPage.jsx

### Integration & Validation

- [X] T070 Verify backend starts without errors and health endpoint responds with ok status
- [X] T071 Execute end-to-end stage workflow test: create idea, move through all stages with comments, verify history
- [X] T072 Verify Phase 1-4 workflows remain unchanged: auth, role access, multi-file ideas, drafts, existing admin evaluation
- [X] T073 Build frontend and verify no errors, test UI for stage display and transitions
- [X] T074 Mark Phase 5 completion in tasks.md and verify clean git status

---

## Dependencies & Execution Order

### Phase Dependencies

- Setup (Phase 1) must complete first.
- Foundational backend work (Phase 2) blocks all user story phases.
- User Story phases execute in priority order for MVP: US1 and US2 (P1) then US3 (P2).
- Bonus phases (US4 and US5) start only after MVP phases pass manual validation.
- Polish phase runs after all desired MVP/bonus work.

### User Story Dependencies

- **US1 (P1)** depends on Phase 2 auth APIs and middleware.
- **US2 (P1)** depends on Phase 2 idea model, upload middleware, and idea endpoints.
- **US3 (P2)** depends on Phase 2 evaluation endpoint and US2 detail flow.
- **US4 (P3, Bonus)** depends on US2 list page and `GET /ideas` endpoint.
- **US5 (P4, Bonus)** depends on US3 dashboard page shell and admin role guard.

### Within Each User Story

- Backend/API integration plumbing before page wiring.
- Validation and error handling after core path implementation.
- Route integration before independent manual verification.

### Priority Mapping to Requested Order

1. Project setup: T001-T004
2. Backend setup: T005-T006
3. MongoDB connection: T007
4. User model and authentication: T009-T011
5. JWT middleware: T012
6. Role-based middleware: T013
7. Idea model: T014
8. Idea submission with single file upload: T015-T016
9. Idea listing and detail endpoints: T017
10. Admin evaluation workflow (backend): T018
11. Frontend React setup: T020-T022
12. Authentication pages: T024
13. Protected routes: T025
14. Idea creation form: T029
15. Idea listing pages: T030-T031
16. Admin dashboard: T037-T038
17. Search and filter bonus: T041-T044
18. Dashboard analytics bonus: T045-T048
19. Manual testing checklist: T049-T051
20. PROJECT_SUMMARY.md completion: T049-T051

---

## Parallel Execution Examples

### User Story 1

- Run T020, T021, T022, and T023 in parallel because they touch different frontend setup/auth files.

### User Story 2

- Run T028 and T029 in parallel after foundational APIs are stable.

### User Story 3

- Run T035 and T037 in parallel while T036 is being prepared.

### User Story 4

- Run T042 in parallel with T041 once backend filter parameter names are fixed.

### User Story 5

- Run T046 in parallel with T045 once dashboard response schema is agreed.

---

## Implementation Strategy

### MVP First

1. Complete Phase 1 and Phase 2.
2. Deliver US1 and US2 (P1) end-to-end.
3. Deliver US3 (P2) evaluation flow.
4. Execute T049 and T050 manual validation before any bonus work.

### Incremental Delivery

1. Auth and role protection (US1).
2. Idea submit/view flow (US2).
3. Admin evaluation (US3).
4. Optional search/filter (US4).
5. Optional analytics (US5).

### Team Parallelization

1. One developer focuses on backend foundational tasks.
2. One developer prepares frontend structure and auth UI once APIs stabilize.
3. Bonus tasks are split only after MVP manual checks pass.
