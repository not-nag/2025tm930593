# AI Usage Log

## Tool Used
**Claude (Anthropic)** — Used via Claude Desktop (Cowork mode) for AI-assisted development.

## Approach
**Option A:** Build from scratch with AI assistance and reflect on AI usage.

---

## Prompt Log

### Prompt 1: Problem Statement Selection
**Prompt:** "I need help choosing an interesting problem statement for my full-stack assignment. The requirements are: React frontend, Node.js backend, MongoDB database, user authentication with roles, CRUD operations."

**AI Output:** Claude suggested four problem statements (Campus Lost & Found, Peer Tutoring Marketplace, Hostel Maintenance Tracker, Club Event Manager) with brief descriptions. I selected "Hostel Maintenance Tracker" as it had clear role-based access needs and practical value.

**What I used:** The problem statement idea and feature scoping.

---

### Prompt 2: Architecture Design
**Prompt:** "Design the system architecture for a Hostel Maintenance Tracker with three roles: resident, maintenance staff, and admin. Include database schema, API endpoints, and component hierarchy."

**AI Output:** Claude generated:
- A visual architecture diagram (3-tier: React → Express → MongoDB)
- Database schema for Users and Complaints collections
- REST API endpoint list with role-based access
- React component hierarchy

**What I used:** The architecture diagram, schema design, and API structure were used as the foundation.

---

### Prompt 3: Backend Development
**Prompt:** "Build the Node.js/Express backend for the Hostel Maintenance Tracker. Include: Mongoose models for User and Complaint, JWT authentication middleware, role-based authorization, CRUD controllers for complaints, user management endpoints, and a seed data script."

**AI Output:** Complete backend code including:
- `models/User.js` — User schema with password hashing
- `models/Complaint.js` — Complaint schema with embedded comments
- `middleware/auth.js` — JWT verification + role authorization
- `controllers/authController.js` — Register, login, getMe
- `controllers/complaintController.js` — Full CRUD + assignment + stats aggregation
- `controllers/userController.js` — Admin user management
- Route files with express-validator validation
- Server entry point with middleware setup
- Seed data script with sample users and complaints

**What I used:** Used the generated code as the starting base, then reviewed and understood each component.

---

### Prompt 4: Frontend Development
**Prompt:** "Build the React frontend with: AuthContext for state management, API service layer with Axios interceptors, Login/Register pages, Dashboard with Recharts, Complaints list with filtering/pagination, Complaint detail with comments, User management for admin, and responsive sidebar layout."

**AI Output:** Complete frontend including:
- `services/api.js` — Axios instance with auth interceptors
- `context/AuthContext.js` — Auth state management
- `App.js` — React Router with protected routes
- `Layout.js` — Sidebar navigation with role-based menu items
- 6 page components (Login, Register, Dashboard, Complaints, ComplaintDetail, NewComplaint, Users)
- `index.css` — Complete responsive CSS (~400 lines)

**What I used:** Used the generated components, reviewed the state management pattern, and understood the routing structure.

---

### Prompt 5: Documentation
**Prompt:** "Generate comprehensive documentation including README with setup instructions, API documentation, and project structure."

**AI Output:** Complete README.md with architecture diagrams, API endpoint tables, setup instructions, and folder structure.

**What I used:** Used as the base documentation, added personal details.

---

## Summary: AI-Generated vs Manually Coded

| Component | AI-Generated | Manually Reviewed/Modified |
|-----------|-------------|---------------------------|
| Problem statement & architecture | Yes | Reviewed and validated |
| Database models (User, Complaint) | Yes | Reviewed field choices and indexes |
| JWT auth middleware | Yes | Understood token flow |
| Backend controllers | Yes | Reviewed query logic and aggregations |
| API routes with validation | Yes | Verified route-controller mapping |
| React AuthContext | Yes | Understood Context API pattern |
| API service layer (Axios) | Yes | Reviewed interceptor logic |
| Page components (6 pages) | Yes | Reviewed state management |
| CSS styling | Yes | Reviewed responsive breakpoints |
| Seed data script | Yes | Modified sample data |
| README & documentation | Yes | Added personal information |
