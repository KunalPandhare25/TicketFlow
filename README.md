
# TicketFlow – Intelligent Support Management System

TicketFlow is a full-stack helpdesk and support management
platform designed to streamline support operations through
intelligent ticket classification, event-driven automation,
SLA management and real-time activity tracking through polling.

The platform provides dedicated workspaces for users and
administrators with a responsive, modern interface.

## Features

### User Workspace

- Secure registration and authentication
- Personalized dashboard
- Create, edit and delete eligible support tickets
- Automatic ticket category and priority classification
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
- Manage support tickets
- Assign tickets to support agents
- Update ticket priority and status
- SLA monitoring and escalation
- Ticket activity tracking
- Support communication
- Notification management
- Advanced analytics dashboard
- Agent performance monitoring
- Customer satisfaction analytics

### Intelligent Automation

- Event-driven architecture
- Rule-based ticket classification
- Automatic SLA deadline calculation
- Scheduled SLA breach detection
- Duplicate escalation prevention
- Automated notification generation
- Ticket activity logging

## Technology Stack

### Frontend

- React.js
- Vite
- Tailwind CSS
- React Router
- Axios
- Recharts
- Lucide React
- React Hot Toast
- CSS-based 3D animations

### Backend

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JSON Web Token (JWT)
- bcrypt.js
- Node Cron
- Express Validator
- Helmet
- Express Rate Limit

## System Architecture

React Frontend
       |
       | REST API
       |
Express Backend
       |
       | Mongoose
       |
MongoDB Atlas

The backend uses an event-driven architecture to
coordinate ticket activities, notifications and
automated support workflows.

## Ticket Lifecycle

Open → In Progress → Resolved → Closed

Resolved and closed tickets can be reopened,
subject to the application's authorization rules.

## SLA Management

| Priority | Resolution Deadline |
|----------|---------------------|
| Critical | 1 hour |
| High     | 4 hours |
| Medium   | 24 hours |
| Low      | 48 hours |

The SLA engine monitors active tickets and
automatically escalates tickets that exceed
their assigned deadlines.

## Project Structure

    TicketFlow/
    ├── backend/
    │   ├── config/
    │   ├── controllers/
    │   ├── events/
    │   ├── middleware/
    │   ├── models/
    │   ├── routes/
    │   ├── server.js
    │   └── package.json
    │
    ├── frontend/
    │   ├── public/
    │   ├── src/
    │   │   ├── components/
    │   │   ├── config/
    │   │   ├── context/
    │   │   ├── hooks/
    │   │   ├── layouts/
    │   │   ├── pages/
    │   │   ├── routes/
    │   │   ├── utils/
    │   │   └── App.jsx
    │   ├── vite.config.js
    │   └── package.json
    │
    └── README.md

## Installation and Setup

### Prerequisites

- Node.js
- npm
- MongoDB Atlas account

### Backend Setup

Navigate to the backend directory:

    cd backend
    npm install

Create a .env file and configure the required
MongoDB connection, JWT secret, server port,
CORS settings and administrator credentials
according to the backend configuration.

Start the backend:

    npm run dev

Backend URL:

    http://localhost:5000

### Frontend Setup

Navigate to the frontend directory:

    cd frontend
    npm install

Create a .env file containing:

    VITE_API_URL=http://localhost:5000/api

Start the frontend:

    npm run dev

Frontend URL:

    http://localhost:5173

## API Modules

| Module | Base Endpoint |
|--------|---------------|
| Authentication | /api/auth |
| Tickets | /api/tickets |
| Administration | /api/admin |
| Analytics | /api/admin/analytics |
| Notifications | /api/notifications |

## Security

- JWT-based authentication
- Password hashing using bcrypt
- Role-based access control
- Ticket ownership verification
- Request validation
- API rate limiting
- Helmet security headers
- Environment-based configuration

## Performance Features

- Route-based code splitting
- Selective lazy loading
- API pagination
- Debounced search
- Automatic data synchronization
- Responsive component layouts
- Production-optimized frontend builds

## Production Build

Generate the frontend production build:

    cd frontend
    npm run build

Preview the production build:

    npm run preview

## Screenshots

Application screenshots will be added here.

## Future Enhancements

- Dedicated support agent role
- Email notifications
- WebSocket-based live updates
- File attachments
- AI-powered support assistant
- Knowledge base integration
- Exportable analytics reports

## Project Status

Core backend and frontend features implemented.
Final testing and deployment preparation in progress.

## Developer

Developed as a full-stack project demonstrating
modern web development, REST API architecture,
database management, automation and responsive
user interface design.

---

TicketFlow Studio | Intelligent Support Management
