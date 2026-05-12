# Feature Specification: InnovatEPAM Portal

**Feature Branch**: `001-innovatepam-portal-spec`

**Created**: 2026-05-12

**Status**: Draft

**Input**: User description: "Create the specification for InnovatEPAM Portal."

## Constitution Alignment *(mandatory)*

- **Spec-first confirmation**: Implementation for this feature begins only after this specification and its follow-on task list are approved.
- **MVP scope confirmation**: The MVP is limited to user registration and login, role-based access, idea submission with one attachment, idea listing and detail viewing, and admin evaluation workflow. Search/filter and analytics remain optional bonus stories.
- **Stack compliance confirmation**: The feature remains within the repository's mandated application stack, authentication model, access-control model, and single-attachment Phase 1 constraint defined by the constitution.
- **Dependency justification**: No additional dependency is required by the specification itself. Any later dependency addition must be justified during planning against the constitution's simplicity rule.
- **Manual testing commitment**: Each user story will produce documented manual test steps and expected outcomes covering happy paths, access-control checks, and common failure cases.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Access the Portal by Role (Priority: P1)

As an employee or admin, I want to register, log in, and log out so that I can securely access the portal functions allowed for my role.

**Why this priority**: Authentication and role recognition are prerequisites for all protected MVP actions.

**Independent Test**: Can be fully tested by registering one submitter account and one admin account, logging in as each user, confirming each sees only role-appropriate navigation and actions, and logging out successfully.

**Acceptance Scenarios**:

1. **Given** a new employee with a unique email, **When** they register with name, email, password, and the submitter role, **Then** the account is created and they can sign in as a submitter.
2. **Given** a registered admin user, **When** they log in with valid credentials, **Then** they gain access to admin-only idea review capabilities.
3. **Given** a signed-in user, **When** they log out, **Then** their authenticated session ends and protected pages are no longer accessible without signing in again.
4. **Given** a user attempts to access a page outside their role permissions, **When** the request is made, **Then** access is denied and the user is kept from performing that action.

---

### User Story 2 - Submit and Track My Ideas (Priority: P1)

As a submitter, I want to create an idea with one attachment and later view my submitted ideas so that I can track the progress of my innovation proposals.

**Why this priority**: Idea submission is the core business outcome for the portal and delivers immediate MVP value.

**Independent Test**: Can be fully tested by logging in as a submitter, creating an idea with the required fields and one attachment, confirming the idea appears in the submitter's list with an initial submitted status, and opening the detail page.

**Acceptance Scenarios**:

1. **Given** a signed-in submitter, **When** they complete the idea form with title, description, category, and one attachment, **Then** the idea is saved with status `submitted`.
2. **Given** a signed-in submitter with previously created ideas, **When** they open the idea list, **Then** they see only their own submitted ideas.
3. **Given** a submitter opens one of their idea detail pages, **When** the page loads, **Then** the page shows title, description, category, attachment link, status, feedback, creator, and creation date.

---

### User Story 3 - Evaluate Submitted Ideas (Priority: P2)

As an admin, I want to review all submitted ideas, update their status, and leave evaluation feedback so that the organization can track and decide which ideas move forward.

**Why this priority**: Admin evaluation completes the MVP workflow and allows visible status progression for submitted ideas.

**Independent Test**: Can be fully tested by logging in as an admin, viewing the full idea list, opening an idea, changing its status to another supported value, adding feedback, and confirming the submitter later sees the updated result.

**Acceptance Scenarios**:

1. **Given** a signed-in admin, **When** they open the idea list, **Then** they see all submitted ideas across all submitters.
2. **Given** an admin views an idea detail page, **When** they update the status to `under review`, `accepted`, or `rejected` and save feedback, **Then** the new status and feedback are stored with that idea.
3. **Given** an idea has been evaluated by an admin, **When** the original submitter opens the same idea detail page, **Then** they can see the updated status and admin feedback.

---

### User Story 4 - Search and Filter Ideas (Priority: P3)

As a portal user, I want to search and filter idea lists so that I can find relevant ideas faster.

**Why this priority**: This improves usability but is not required for the MVP workflow to function.

**Independent Test**: Can be fully tested by creating ideas with different titles, descriptions, categories, and statuses, then confirming search and filter results match the signed-in user's permitted data set.

**Acceptance Scenarios**:

1. **Given** a list of ideas visible to the signed-in user, **When** the user searches by title or description text, **Then** only matching visible ideas are shown.
2. **Given** a list of ideas visible to the signed-in user, **When** the user filters by category and status, **Then** only ideas matching the selected filters are shown.
3. **Given** a submitter uses search or filters, **When** results are displayed, **Then** only that submitter's own ideas appear.
4. **Given** an admin uses search or filters, **When** results are displayed, **Then** ideas from all submitters can appear if they match the criteria.

---

### User Story 5 - View Admin Analytics (Priority: P4)

As an admin, I want a simple dashboard summary of idea activity so that I can understand portfolio status at a glance.

**Why this priority**: Analytics are helpful but explicitly optional and lower priority than the core submission and evaluation workflow.

**Independent Test**: Can be fully tested by creating ideas in multiple categories and statuses, opening the admin dashboard, and verifying that summary counts and acceptance rate reflect the underlying data.

**Acceptance Scenarios**:

1. **Given** an admin opens the dashboard, **When** summary data is available, **Then** they see total ideas and counts for `submitted`, `under review`, `accepted`, and `rejected` ideas.
2. **Given** ideas exist in multiple categories, **When** the admin views category analytics, **Then** the dashboard shows idea counts by category.
3. **Given** at least one idea has been evaluated, **When** the dashboard is shown, **Then** the acceptance rate is displayed as the proportion of accepted ideas among all evaluated ideas.

### Edge Cases

- What happens when a user tries to register with an email address that already exists?
- How does the system handle login attempts with invalid credentials?
- What happens when a submitter attempts to upload no attachment, more than one attachment, or an unsupported file reference?
- How does the system behave when required idea fields are missing or blank?
- What happens when an admin or submitter attempts to open an idea that does not exist?
- How does the system handle a submitter attempting to access another submitter's idea directly?
- What happens when an admin saves feedback without changing status, or changes status without adding feedback?
- How are empty-state lists handled when a user has no visible ideas or a search/filter returns no matches?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST allow a new user to register with name, email, password, and one assigned role.
- **FR-002**: System MUST support exactly two user roles in Phase 1: submitter and admin.
- **FR-003**: System MUST allow a registered user to log in with email and password.
- **FR-004**: System MUST allow an authenticated user to log out.
- **FR-005**: System MUST restrict protected actions based on the authenticated user's role.
- **FR-006**: System MUST allow a submitter to create an idea using title, description, category, and one file attachment.
- **FR-007**: System MUST support these idea categories in Phase 1: Technical Innovation, Process Improvement, Client Solution, Cost Saving, and Other.
- **FR-008**: System MUST assign each newly created idea an initial status of `submitted`.
- **FR-009**: System MUST associate each idea with the user who created it.
- **FR-010**: System MUST record the creation date for each idea.
- **FR-011**: System MUST allow a submitter to view only ideas they created.
- **FR-012**: System MUST allow an admin to view all submitted ideas.
- **FR-013**: System MUST provide an idea detail view containing title, description, category, attachment link, status, feedback, creator, and creation date.
- **FR-014**: System MUST allow an admin to change an idea's status only to one of these values: `submitted`, `under review`, `accepted`, or `rejected`.
- **FR-015**: System MUST allow an admin to add or update evaluation feedback for an idea.
- **FR-016**: System MUST make updated status and feedback visible to the idea's submitter.
- **FR-017**: System MUST validate required registration, login, idea submission, and evaluation inputs before accepting them.
- **FR-018**: System MUST reject unauthorized attempts to view or modify ideas outside a user's permitted scope.
- **FR-019**: System MUST provide meaningful error feedback for common authentication, authorization, validation, missing-resource, and attachment-related failures.
- **FR-020**: If the search and filter bonus is implemented, the system MUST let users search visible ideas by title or description.
- **FR-021**: If the search and filter bonus is implemented, the system MUST let users filter visible ideas by category and status.
- **FR-022**: If the analytics bonus is implemented, the system MUST provide admins a dashboard showing total ideas, counts by status, counts by category, and acceptance rate.
- **FR-023**: System MUST include README.md and PROJECT_SUMMARY.md in the project repository.

### Key Entities *(include if feature involves data)*

- **User**: Represents a person who can access the portal, with name, email, password credential, assigned role, and account creation information.
- **Idea**: Represents an innovation proposal submitted by a user, with title, description, category, one attachment reference, current status, feedback, creator, and creation date.
- **Evaluation Update**: Represents an admin-authored decision change on an idea, including the chosen status and feedback text visible to the submitter.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A new user can register, sign in, and sign out successfully in under 2 minutes without developer intervention.
- **SC-002**: 100% of protected submitter-only and admin-only actions enforce the correct role boundary during manual testing.
- **SC-003**: A submitter can complete idea submission with one attachment and see the saved idea in their list on the first attempt in at least 90% of manual test runs.
- **SC-004**: An admin can open an idea, update its status, add feedback, and save the evaluation in under 1 minute during manual testing.
- **SC-005**: The application starts locally and supports the full MVP submission-to-evaluation workflow without blocking errors.
- **SC-006**: If the search and filter bonus is implemented, users can locate a target idea from a prepared sample set within 30 seconds using search or filters.
- **SC-007**: If the analytics bonus is implemented, dashboard summary values match the underlying sample data with no manual calculation discrepancies.
- **SC-008**: The repository contains up-to-date README.md and PROJECT_SUMMARY.md documents describing the project scope and usage.

## Assumptions

- The portal is intended for local development and demonstration use in a course MVP rather than production deployment.
- User accounts can be created directly with one of the two supported roles during Phase 1.
- One attachment per idea is sufficient for the MVP and attachment versioning is out of scope.
- Feedback is a single evaluator comment stored on the idea record rather than a threaded discussion.
- Manual testing documentation will be the primary proof of behavior for acceptance.
- Search/filter and analytics are optional bonus scope and may be deferred without blocking MVP completion.