# InnovatEPAM Portal

Employee innovation management platform for course MVP delivery with bonus search/filter and admin analytics.

**Status**: Complete – MVP + Bonus Features Implemented and Validated

## Project Overview

InnovatEPAM Portal enables submitters to create innovation ideas with a single attachment and allows admins to review, evaluate, and update idea status. The platform includes comprehensive search/filtering and admin dashboard analytics.

**Key Technologies**: React 18 + Vite, Node.js 20 + Express, MongoDB, JWT, Tailwind CSS

## Features

### MVP Core (Complete ✓)
- **Authentication**: Register, login, logout with role selection (submitter/admin)
- **Idea Management**: Submitters create ideas with title, description, category, and one file attachment
- **Listing & Details**: Role-scoped views (admins see all, submitters see their own)
- **Admin Evaluation**: Review ideas, set status, and provide feedback visible to submitters
- **File Handling**: Upload and download single attachment per idea

### Bonus Features (Complete ✓)
- **Search & Filter**: Find ideas by title/description, category, or status with combined filtering
- **Admin Analytics**: Dashboard showing total ideas, status distribution, category breakdown, and acceptance rate

## Project Structure

```
backend/                    # Node.js + Express server
├── src/
│   ├── config/            # Database and environment config
│   ├── controllers/        # Route handlers (auth, ideas, evaluation, dashboard)
│   ├── middleware/         # Auth, validation, error handling, uploads
│   ├── models/             # Mongoose schemas (User, Idea)
│   ├── routes/             # Express route definitions
│   ├── utils/              # Shared utilities (asyncHandler)
│   └── server.js           # Entry point
├── uploads/                # User-uploaded files
├── .env.example            # Environment template
└── package.json            # Dependencies

frontend/                   # React + Vite app
├── src/
│   ├── api/                # HTTP clients (ideaApi, evaluationApi, dashboardApi)
│   ├── components/         # Reusable UI components (IdeaFilters)
│   ├── context/            # React Context (AuthContext)
│   ├── layouts/            # Page layouts (AppLayout)
│   ├── pages/              # Feature pages (Login, IdeaList, CreateIdea, Dashboard, etc.)
│   ├── routes/             # Route guards (ProtectedRoute, AdminRoute)
│   ├── utils/              # Helpers (tokenStorage, evaluationValidation)
│   └── main.jsx            # Entry point
├── .env.example            # Environment template
└── package.json            # Dependencies

docs/                       # Project documentation
.specify/                   # SpecKit artifacts (spec, plan, tasks, data-model, contracts)
PROJECT_SUMMARY.md          # Complete project report
```

## Quick Start

### Prerequisites
- **Node.js** 20+ (LTS)
- **MongoDB** (local or MongoDB Atlas connection string)
- **npm** 10+
- Modern browser (Chrome, Safari, Firefox, Edge)

### Backend Setup

1. **Configure environment**:
   ```bash
   cd backend
   cp .env.example .env
   ```
   Edit `.env` with your MongoDB connection string:
   ```env
   MONGO_URI=mongodb://localhost:27017/innovatepam-portal
   JWT_SECRET=your-secret-key-here
   PORT=5000
   CLIENT_ORIGIN=http://localhost:5173
   UPLOAD_DIR=uploads
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start development server**:
   ```bash
   npm run dev
   ```
   Backend runs on http://localhost:5000

4. **Health check**:
   ```bash
   curl http://localhost:5000/api/health
   ```

### Frontend Setup

1. **Configure environment**:
   ```bash
   cd frontend
   cp .env.example .env
   ```
   Edit `.env` (typically already correct):
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start development server**:
   ```bash
   npm run dev
   ```
   Frontend runs on http://localhost:5173

4. **Build for production**:
   ```bash
   npm run build
   ```

## Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000/api
- **Health Check**: http://localhost:5000/api/health
- **Uploads**: http://localhost:5000/uploads/[filename]

## Test Accounts

Use these credentials to demo the platform:

### Submitter Account
- **Email**: `submitter@test.com`
- **Password**: `password123`
- **Role**: Submitter
- **Permissions**: Create ideas, view own ideas, see admin feedback

### Admin Account
- **Email**: `admin@test.com`
- **Password**: `password123`
- **Role**: Admin
- **Permissions**: View all ideas, evaluate and provide feedback, access analytics dashboard

## API Overview

### Authentication
- `POST /api/auth/register` – Register new user
- `POST /api/auth/login` – Login and receive JWT token

### Ideas (Role-Scoped)
- `GET /api/ideas?search=...&category=...&status=...` – List ideas with optional filters
- `GET /api/ideas/:ideaId` – Get idea detail
- `POST /api/ideas` – Create new idea (submitter only)

### Evaluation (Admin Only)
- `PATCH /api/ideas/:ideaId/evaluation` – Update idea status and feedback

### Admin Analytics (Admin Only)
- `GET /api/admin/dashboard` – Get aggregated statistics

## Manual Testing

See **PROJECT_SUMMARY.md** for comprehensive testing approach and results:
- MVP user journey validation
- Bonus feature testing (search, filter, analytics)
- Edge cases and authorization checks
- Frontend build verification

## Technology Decisions

- **React + Vite**: Modern frontend tooling with fast refresh
- **MongoDB + Mongoose**: Flexible schema for MVP evolution
- **JWT + localStorage**: Stateless auth for simplicity (MVP scope)
- **Tailwind CSS**: Rapid UI development without custom CSS
- **Multer + Local Storage**: Simple file handling for MVP

For detailed architecture decisions and lessons learned, see **PROJECT_SUMMARY.md**.

## Production Roadmap

To scale beyond MVP, consider:
1. Automated test coverage (Jest, React Testing Library, Supertest)
2. Full-text search (MongoDB text indexes or Elasticsearch)
3. JWT refresh token rotation for enhanced security
4. Pagination for large idea lists
5. Rate limiting and input sanitization
6. Docker containerization and CI/CD pipeline
7. Cloud deployment (Azure App Service, AWS EC2)
8. Advanced error recovery and monitoring

## Git Workflow

This repository uses semantic commit messages and feature branches:
- `feat: ...` – New features (T###)
- `fix: ...` – Bug fixes
- `docs: ...` – Documentation
- `style: ...` – UI/styling updates
- `refactor: ...` – Code refactoring
- `test: ...` – Test additions

View full commit history: `git log --oneline`

## Support & Questions

For issues or questions:
1. Check **PROJECT_SUMMARY.md** for challenges and solutions
2. Review **.specify/** artifacts for design rationale
3. Check **docs/** folder for additional documentation

## Deliverables

- ✓ Complete backend API with authentication and role-based access
- ✓ React frontend with all user stories implemented
- ✓ MVP user journeys tested and validated
- ✓ Bonus search/filter functionality
- ✓ Admin analytics dashboard
- ✓ Comprehensive documentation and project summary
- ✓ Clean frontend build (100 modules, ~76 kB gzipped)
- ✓ Clean backend startup with no errors

**Project Completed**: May 13, 2026
