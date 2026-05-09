# Hostel Maintenance Tracker

A full-stack web application for managing and tracking maintenance complaints in student hostels. Built with React (frontend) and Node.js/Express (backend) with MongoDB for data persistence.

## Problem Statement

Hostels face challenges in managing maintenance requests from residents. Issues like plumbing leaks, electrical faults, broken furniture, and pest infestations are often reported informally, leading to lost requests, delayed repairs, and frustrated residents. This system digitizes the entire workflow from complaint submission to resolution tracking.

## Features

### For Residents
- Register and login with JWT-based authentication
- Submit maintenance complaints with category, priority, and description
- Track complaint status in real-time
- Add comments to existing complaints
- View personal complaint history on dashboard

### For Maintenance Staff
- View complaints assigned to them
- Update complaint status (in progress, resolved)
- Add work notes via comments
- Dashboard with workload statistics

### For Administrators (Wardens)
- View all complaints across hostel blocks
- Assign complaints to maintenance staff based on specialization
- Change complaint status and manage workflow
- Analytics dashboard with charts (status distribution, category breakdown)
- Manage users (create staff accounts, activate/deactivate users)

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Recharts, Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB with Mongoose ODM |
| Authentication | JWT (JSON Web Tokens), bcryptjs |
| Validation | express-validator |
| Styling | Custom CSS (no framework dependency) |

## Architecture

```
┌─────────────────────────────────────────────────┐
│                  React Frontend                  │
│  (Components, Pages, Context, Services)          │
└───────────────────┬─────────────────────────────┘
                    │ HTTP (Axios)
┌───────────────────▼─────────────────────────────┐
│              Express.js Backend                  │
│  ┌──────────┐  ┌────────────┐  ┌─────────────┐ │
│  │  Routes   │→│ Middleware  │→│ Controllers  │ │
│  │ /api/auth │  │ JWT Auth   │  │ Auth         │ │
│  │ /api/comp │  │ Role Guard │  │ Complaint    │ │
│  │ /api/user │  │ Validator  │  │ User         │ │
│  └──────────┘  └────────────┘  └──────┬──────┘ │
└───────────────────────────────────────┼─────────┘
                                        │
┌───────────────────────────────────────▼─────────┐
│                   MongoDB                        │
│  Collections: users, complaints                  │
└─────────────────────────────────────────────────┘
```

## Database Schema

### Users Collection
| Field | Type | Description |
|-------|------|-------------|
| name | String | Full name (required) |
| email | String | Unique email (required) |
| password | String | Hashed with bcrypt (required) |
| role | Enum | resident, staff, admin |
| phone | String | Contact number |
| roomNumber | String | Room (for residents) |
| hostelBlock | String | Block (for residents) |
| specialization | String | e.g., plumbing, electrical (for staff) |
| isActive | Boolean | Account status |

### Complaints Collection
| Field | Type | Description |
|-------|------|-------------|
| title | String | Brief summary (required) |
| description | String | Detailed description (required) |
| category | Enum | plumbing, electrical, furniture, cleaning, pest_control, internet, security, other |
| priority | Enum | low, medium, high, urgent |
| status | Enum | pending, assigned, in_progress, resolved, closed, rejected |
| createdBy | ObjectId | Reference to User |
| assignedTo | ObjectId | Reference to staff User |
| roomNumber | String | Location of issue |
| hostelBlock | String | Hostel block |
| comments | Array | Sub-documents with user ref and text |
| resolvedAt | Date | Resolution timestamp |

## Project Setup

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local or Atlas cloud)
- npm or yarn

### Backend Setup
```bash
cd backend
cp .env.example .env    # Edit with your MongoDB URI and JWT secret
npm install
npm run seed            # Load sample data
npm run dev             # Start development server on port 5000
```

### Frontend Setup
```bash
cd frontend
npm install
npm start               # Start React dev server on port 3000
```

### Sample Login Credentials (after seeding)
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@hostel.edu | admin123 |
| Staff | ramesh@hostel.edu | staff123 |
| Staff | suresh@hostel.edu | staff123 |
| Resident | priya@hostel.edu | student123 |
| Resident | rahul@hostel.edu | student123 |

## API Documentation

### Authentication
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | /api/auth/register | Register new resident | Public |
| POST | /api/auth/login | Login and get JWT token | Public |
| GET | /api/auth/me | Get current user profile | Authenticated |

### Complaints
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | /api/complaints | Create new complaint | Resident |
| GET | /api/complaints | List complaints (filtered by role) | Authenticated |
| GET | /api/complaints/:id | Get complaint details | Authenticated |
| PUT | /api/complaints/:id | Update complaint | Owner/Staff/Admin |
| DELETE | /api/complaints/:id | Delete complaint | Admin |
| PUT | /api/complaints/:id/assign | Assign to staff | Admin |
| POST | /api/complaints/:id/comments | Add comment | Authenticated |
| GET | /api/complaints/stats | Dashboard statistics | Staff/Admin |

### Users
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | /api/users | List all users | Admin |
| GET | /api/users/staff | List staff members | Admin |
| POST | /api/users | Create staff/admin user | Admin |
| PUT | /api/users/:id | Update user | Admin |

## Component Hierarchy

```
App
├── AuthProvider (Context)
├── LoginPage
├── RegisterPage
└── Layout (Sidebar + Main)
    ├── DashboardPage
    │   ├── StatCards
    │   ├── PieChart (Status)
    │   └── BarChart (Category)
    ├── ComplaintsPage
    │   ├── FiltersBar
    │   ├── ComplaintsTable
    │   └── Pagination
    ├── NewComplaintPage
    │   └── ComplaintForm
    ├── ComplaintDetailPage
    │   ├── DescriptionCard
    │   ├── CommentsSection
    │   ├── DetailsCard
    │   └── AdminActionsCard
    └── UsersPage
        ├── UsersTable
        └── CreateUserModal
```

## Folder Structure

```
hostel-maintenance-tracker/
├── backend/
│   ├── src/
│   │   ├── config/          # Database configuration
│   │   ├── controllers/     # Request handlers
│   │   ├── middleware/       # Auth, error handling
│   │   ├── models/          # Mongoose schemas
│   │   ├── routes/          # API route definitions
│   │   ├── utils/           # Seed data, helpers
│   │   └── server.js        # Express app entry point
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── context/         # React Context (Auth)
│   │   ├── pages/           # Page-level components
│   │   ├── services/        # API service layer
│   │   ├── App.js           # Router and route config
│   │   ├── index.js         # Entry point
│   │   └── index.css        # Global styles
│   └── package.json
├── docs/                    # Documentation files
└── README.md
```

## Author

Nagaraja Thamankar  
BITS Pilani — SE ZG503 Full Stack Application Development  
Assignment Submission: May 2026
