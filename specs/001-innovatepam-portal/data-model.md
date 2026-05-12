# Data Model: InnovatEPAM Portal

## Entity: User

**Purpose**: Represents a portal account that can authenticate and operate as either a submitter or an admin.

### Fields

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| id | ObjectId | Yes | Primary identifier |
| name | String | Yes | Trimmed display name |
| email | String | Yes | Unique, lowercased login identity |
| passwordHash | String | Yes | Result of bcrypt hashing; plain password is never stored |
| role | Enum(`submitter`, `admin`) | Yes | Determines route and API authorization |
| createdAt | Date | Yes | Auto-generated |
| updatedAt | Date | Yes | Auto-generated |

### Validation Rules

- `name` must be non-empty after trimming.
- `email` must be unique and valid in email format.
- `passwordHash` must exist only after successful password validation and hashing.
- `role` must be exactly `submitter` or `admin`.

## Entity: Idea

**Purpose**: Represents an innovation idea submitted by a submitter and later evaluated by an admin.

### Fields

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| id | ObjectId | Yes | Primary identifier |
| title | String | Yes | Short idea summary |
| description | String | Yes | Main idea content |
| category | Enum | Yes | `Technical Innovation`, `Process Improvement`, `Client Solution`, `Cost Saving`, `Other` |
| attachment | Attachment | Yes | One uploaded file reference only |
| status | Enum | Yes | `submitted`, `under review`, `accepted`, `rejected` |
| feedback | String | No | Admin comment visible to submitter |
| creatorId | ObjectId | Yes | References `User.id` |
| creatorNameSnapshot | String | Yes | Optional denormalized name for list/detail rendering |
| reviewedById | ObjectId | No | Admin user who last updated evaluation |
| reviewedAt | Date | No | Timestamp of last evaluation update |
| createdAt | Date | Yes | Auto-generated |
| updatedAt | Date | Yes | Auto-generated |

### Validation Rules

- `title` must be non-empty and reasonably short for list rendering.
- `description` must be non-empty.
- `category` must be one of the five allowed values.
- `attachment` must exist and contain exactly one file metadata object.
- `status` defaults to `submitted` on creation.
- `feedback` is optional but, when present, should be trimmed.
- `creatorId` must reference an existing user.

### State Transitions

| Current State | Allowed Next State(s) | Actor |
|---------------|-----------------------|-------|
| `submitted` | `submitted`, `under review`, `accepted`, `rejected` | admin |
| `under review` | `submitted`, `under review`, `accepted`, `rejected` | admin |
| `accepted` | `submitted`, `under review`, `accepted`, `rejected` | admin |
| `rejected` | `submitted`, `under review`, `accepted`, `rejected` | admin |

MVP note: any admin-set supported status remains valid to keep evaluation logic simple and aligned with the current specification.

## Value Object: Attachment

**Purpose**: Stores metadata for the single uploaded file attached to an idea.

### Fields

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| originalName | String | Yes | File name provided by the user |
| storedName | String | Yes | Unique filename saved by Multer |
| relativePath | String | Yes | Path under local uploads directory |
| mimeType | String | Yes | Uploaded file MIME type |
| size | Number | Yes | File size in bytes |

### Validation Rules

- Exactly one attachment object is allowed per idea.
- `relativePath` must point to a file under the backend uploads directory.

## Derived Views

### Idea List View

- Submitter: only ideas where `creatorId` matches the authenticated user.
- Admin: all ideas.
- Optional filters: search text, category, status.

### Dashboard Metrics (Bonus)

- Total ideas
- Count by status
- Count by category
- Acceptance rate = accepted ideas / all evaluated ideas where status is `accepted` or `rejected`