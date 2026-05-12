<!--
Sync Impact Report
- Version change: template placeholders -> 1.0.0
- Modified principles:
	- [PRINCIPLE_1_NAME] -> I. Specification-Driven Delivery
	- [PRINCIPLE_2_NAME] -> II. MVP-First Simplicity
	- [PRINCIPLE_3_NAME] -> III. Prescribed Technology Stack
	- [PRINCIPLE_4_NAME] -> IV. Secure Access and Validation
	- [PRINCIPLE_5_NAME] -> V. Maintainable Quality and Testing Discipline
- Added sections:
	- Technical Standards
	- Workflow and Quality Gates
- Removed sections:
	- None
- Templates requiring updates:
	- ✅ updated: .specify/templates/plan-template.md
	- ✅ updated: .specify/templates/spec-template.md
	- ✅ updated: .specify/templates/tasks-template.md
	- ⚠ pending review: .specify/templates/commands/*.md (directory not present)
	- ⚠ pending review: README.md (currently empty; no principle references to sync)
- Deferred TODOs:
	- None
-->

# InnovatEPAM Portal Constitution

## Core Principles

### I. Specification-Driven Delivery
All feature work MUST originate from approved specification artifacts and linked
tasks. Implementation MUST NOT begin before spec and tasks are documented.
Generated and manual code changes MUST remain aligned with the current spec,
plan, and tasks at all times.
Rationale: This keeps the project predictable, reviewable, and course-friendly.

### II. MVP-First Simplicity
The team MUST optimize for a working course MVP over polish and advanced extras.
Design and implementation choices MUST prioritize clarity, maintainability, and
small scope. Any complexity not directly required for current user stories MUST
be deferred.
Rationale: Simpler scope improves delivery speed and reduces failure risk.

### III. Prescribed Technology Stack
Frontend MUST use React + Vite. Backend MUST use Node.js + Express. Persistence
MUST use MongoDB. Authentication MUST use JWT. Access control MUST enforce role-
based permissions for submitter and admin roles. File uploads in Phase 1 MUST
use Multer with single-file upload only. Recharts MAY be used only for bonus
dashboard analytics features.
Rationale: A fixed stack minimizes onboarding friction and architecture drift.

### IV. Secure Access and Validation
User input MUST be validated on both frontend and backend wherever feasible.
Authorization checks MUST be enforced server-side for every protected action.
The system MUST include meaningful error handling for common user and system
failures (invalid payloads, authentication failures, authorization denials,
missing resources, and upload issues).
Rationale: Validation and access control are required for data integrity and
trustworthy behavior.

### V. Maintainable Quality and Testing Discipline
Code MUST follow clean code principles, readable naming, and clear folder
structure. Unnecessary dependencies MUST NOT be added. Manual testing
documentation is the primary verification method and MUST be updated alongside
feature delivery. Automated tests are encouraged but secondary unless explicitly
required by the feature specification.
Rationale: Maintainability and documented verification are critical for course
evaluation and team continuity.

## Technical Standards

- Product scope: employee innovation management platform supporting idea
	submission with attachments, evaluator/admin review, status decisions
	(accept/reject), and commenting workflows.
- API and UI contracts MUST map directly to approved requirements and user
	stories.
- Dependency additions MUST include clear justification in the implementation
	plan when existing stack capabilities are insufficient.
- Data models and endpoints MUST preserve role boundaries between submitter and
	admin actors.

## Workflow and Quality Gates

- Constitutional gate in planning: implementation plans MUST pass a
	constitution check before research and before design completion.
- Task gate: tasks MUST be grouped by user story and preserve independent,
	testable increments.
- Validation gate: each user story MUST include documented manual test steps and
	expected outcomes before being marked complete.
- Review gate: pull requests MUST verify stack compliance, validation coverage,
	role enforcement, and error-handling behavior for changed paths.

## Governance

This constitution supersedes conflicting local practices for this repository.
Amendments require: (1) documented rationale, (2) explicit update of affected
templates and guidance files, and (3) team approval within the course workflow.

Versioning policy:
- MAJOR: backward-incompatible governance changes or principle removals.
- MINOR: new principle/section or materially expanded guidance.
- PATCH: wording clarifications and non-semantic refinements.

Compliance review expectations:
- Every plan MUST include a Constitution Check section and explicit pass/fail
	notes.
- Every spec and tasks artifact MUST demonstrate alignment with this
	constitution before implementation starts.
- Non-compliant work MUST be corrected before merge unless a documented,
	time-bound exception is approved.

**Version**: 1.0.0 | **Ratified**: 2026-05-12 | **Last Amended**: 2026-05-12
