# TicketFlow – Intelligent Support Management System

**TicketFlow Studio | Intelligent support. Simplified.**

TicketFlow is a full-stack MERN helpdesk platform designed to streamline support operations through rule-based ticket classification, event-driven automation, SLA management and automatic activity synchronization through polling.

The platform provides dedicated user and administrator workspaces with a responsive interface, light and dark themes, and interactive CSS-based 3D animations.

## Live Demo

| Resource | Link |
| --- | --- |
| Live application | [Open TicketFlow](https://ticket-flow-xi.vercel.app/) |
| Backend API | [Render API](https://ticketflow-backend-tpb9.onrender.com/) |
| API health check | [Check API status](https://ticketflow-backend-tpb9.onrender.com/api/health) |
| Source code | [GitHub repository](https://github.com/KunalPandhare25/TicketFlow) |

> **Hosting note:** The backend uses Render's free tier. Initial requests may be delayed after inactivity, and scheduled SLA monitoring pauses while the service is asleep. This deployment is intended for demonstration rather than guaranteed production SLA coverage.

## Features

### User Workspace

- Secure registration and authentication
- Personalized dashboard
- Create, edit and delete eligible support tickets
- Automatic category and priority classification
- Ticket status and progress tracking
- SLA countdown
- Ticket comments and communication
- Activity timeline
- In-app notifications
- Ticket reopening
- Customer feedback and ratings
- Light and dark themes

### Administrator Workspace

- Centralized support dashboard
- Ticket management, search, filtering and pagination
- Assign tickets to support agents (administrator accounts in the current implementation)
- Update ticket priority and status
- SLA monitoring and escalation
- Ticket activity tracking and support communication
- Notification management
- Analytics dashboard and ticket trends
- Agent performance monitoring
- Customer satisfaction analytics

### Intelligent Automation

- Event-driven architecture using Node.js EventEmitter
- Rule-based ticket classification
- Automatic SLA deadline calculation
- Scheduled SLA breach detection using Node Cron
- Duplicate escalation prevention
- Automated notification generation
- Ticket activity logging

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React.js, Vite, Tailwind CSS, React Router |
| UI and visualization | Lucide React, Recharts, React Hot Toast, CSS animations |
| API communication | Axios, REST API |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JSON Web Token (JWT), bcrypt.js |
| Automation | Node.js EventEmitter, Node Cron |
| Security | Helmet, Express Validator, Express Rate Limit, CORS |
| Deployment | Vercel (frontend), Render (backend), GitHub (source control) |

## System Architecture

```mermaid
flowchart TD
    U[User Workspace] --> F[React Frontend - Vercel]
    A[Admin Workspace] --> F
    F <-->|HTTPS REST API| B[Express Backend - Render]
    B <-->|Mongoose| D[(MongoDB Atlas)]
    B --> E[Event Bus]
    E --> L[Activity Logging]
    E --> N[Notification Service]
    S[SLA Scheduler] --> B
    L --> D
    N --> D
```

The backend uses an in-process event bus to coordinate ticket activities, notifications and automated workflows. The frontend retrieves updates through polling. Classification is rule-based rather than machine-learning based.

## Ticket Lifecycle

```mermaid
flowchart LR
    O[Open] --> P[In Progress]
    P --> R[Resolved]
    R --> C[Closed]
    R -->|Reopen| O
    C -->|Reopen| O
```

Resolved and closed tickets may be reopened by eligible ticket owners. Feedback is associated with the ticket's resolution cycle.

## SLA Management

| Priority | Resolution Deadline |
| --- | --- |
| Critical | 1 hour |
| High | 4 hours |
| Medium | 24 hours |
| Low | 48 hours |

The SLA engine monitors active tickets and escalates tickets that exceed their assigned deadlines. Duplicate escalations are prevented, and resolved or closed tickets are excluded from active breach detection.

## Project Structure

```text
TicketFlow/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── events/
│   ├── jobs/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── services/
│   ├── utils/
│   ├── .env.example
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── config/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── utils/
│   │   └── App.jsx
│   ├── .env.example
│   ├── vercel.json
│   ├── vite.config.js
│   └── package.json
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js 24 LTS (recommended to match deployment)
- npm and Git
- MongoDB Atlas account and configured database access
- Access to the GitHub repository

### Clone the repository

```bash
git clone https://github.com/KunalPandhare25/TicketFlow.git
cd TicketFlow
```

### Backend Setup

From the project root:

```bash
cd backend
npm ci
```

Create `backend/.env` using `backend/.env.example` as a template. Example configuration:

```dotenv
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_jwt_secret
JWT_EXPIRES_IN=1d
ADMIN_NAME=TicketFlow Admin
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your_secure_admin_password
```

Replace placeholders with your own values. Configure Atlas database permissions and IP access for your environment. Never commit actual credentials.

Start the backend:

```bash
npm run dev
```

For initial administrator creation, configure the administrator variables and run `npm run seed:admin` from the backend directory when needed. Keep administrator credentials private.

Local API: <http://localhost:5000>

Health check: <http://localhost:5000/api/health>

### Frontend Setup

In a separate terminal, from the project root:

```bash
cd frontend
npm ci
```

Create `frontend/.env` using the provided template:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Local application: <http://localhost:5173>

## API Modules

| Module | Base Endpoint |
| --- | --- |
| Health check | `/api/health` |
| Authentication | `/api/auth` |
| Tickets, comments, activity and feedback | `/api/tickets` |
| Administration | `/api/admin` |
| Analytics | `/api/admin/analytics` |
| Notifications | `/api/notifications` |

Protected endpoints require a valid JWT. Administrator operations additionally require administrator authorization.

## Security

- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control
- Ticket ownership verification
- Request validation and JSON body size limits
- General and authentication-specific rate limiting
- Helmet security headers
- Configured CORS origin
- Environment-based configuration and ignored secret files

## Performance Features

- Route-based code splitting and selective lazy loading
- API pagination and debounced search
- Automatic data synchronization through polling
- Responsive component layouts
- Production-optimized Vite builds

## Production Build

From the project root:

```bash
cd frontend
npm run build
npm run preview
```

The production build is generated in `frontend/dist/`. The preview server normally uses port 4173; the backend CORS configuration must allow that origin if testing API calls from the preview.

## Deployment

| Configuration | Backend (Render) | Frontend (Vercel) |
| --- | --- | --- |
| Root directory | `backend` | `frontend` |
| Install/build command | `npm ci` | `npm ci`, then `npm run build` |
| Start command | `npm start` | Static hosting |
| Output directory | — | `dist` |
| Health check | `/api/health` | — |

Production frontend environment variable:

```dotenv
VITE_API_URL=https://ticketflow-backend-tpb9.onrender.com/api
```

Production backend CORS origin:

```dotenv
CLIENT_URL=https://ticket-flow-xi.vercel.app
```

Set private backend environment variables directly in Render. Render supplies the server port. The frontend's SPA rewrite configuration supports direct navigation and page refreshes on React Router routes.

## Application Showcase

![TicketFlow Studio](screenshots/register.png)

<details>
<summary><b>01. Authentication</b></summary>

![Login](screenshots/login.png)

</details>

<details>
<summary><b>02. User Dashboard</b></summary>

### Dark Mode

![Dark Mode](screenshots/user-dashboard-dark.jpeg)

### Light Mode

![Light Mode](screenshots/user-dashboard-light.jpeg)

</details>

<details>
<summary><b>03. Smart Ticket Creation</b></summary>

![Create Ticket](screenshots/create-ticket.jpeg)

</details>

<details>
<summary><b>04. Ticket Management & SLA Tracking</b></summary>

### My Tickets

![My Tickets](screenshots/my-tickets.jpeg)

### Ticket Details

![Ticket Details](screenshots/ticket-details.jpeg)

</details>

<details>
<summary><b>05. Administrator Workspace</b></summary>

### Admin Dashboard

![Admin Dashboard](screenshots/admin-dashboard.jpeg)

### All Tickets

![All Tickets](screenshots/admin-tickets.jpeg)

### Ticket Administration

![Ticket Administration](screenshots/admin-ticket-detail.jpeg)

</details>

<details>
<summary><b>06. Advanced Analytics</b></summary>

![Analytics](screenshots/analytics.jpeg)

</details>

<details>
<summary><b>07. Notification Centre</b></summary>

![Notifications](screenshots/notifications.jpeg)

</details>

[Explore Live Application](https://ticket-flow-xi.vercel.app/)

## Project Status

- Core backend and frontend features implemented
- Source code uploaded to GitHub
- Backend deployed on Render and connected to MongoDB Atlas
- Frontend deployed on Vercel
- Production CORS configuration completed
- Final live testing reported complete by the developer; individual test results have not been independently verified
- Mobile responsiveness, final security review and further dashboard performance optimization remain follow-up items

## Future Enhancements

- Dedicated support agent role with granular permissions
- Email notifications
- WebSocket-based live updates
- File attachments
- AI-powered support assistant
- Knowledge base integration
- Exportable analytics reports
- Reliable always-on SLA monitoring and durable background events

## Developer

**Kunal Pandhare** — [GitHub Profile](https://github.com/KunalPandhare25)

Developed as a full-stack project demonstrating modern web development, REST API architecture, database management, event-driven automation and responsive user interface design.

---

**TicketFlow Studio | Intelligent Support Management**
