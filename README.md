# LinkUp

**Find people. Build connections.**

LinkUp is a people discovery and networking platform where users can create profiles, discover people with shared skills and interests, manage connections, and see how closely they are connected to others.


## Screenshots

### User Profile

![LinkUp Profile](Images/profile.png)



### People Discovery

![LinkUp Home](Images/discover.png)

### Recommendations

![LinkUp Recommendations](Images/recommendation.png)



## Features

- **Authentication** — Register, login, logout with JWT and bcrypt password hashing
- **User Profiles** — Create and edit profiles with skills, interests, education, and more
- **People Discovery** — Search and filter users by name, college, company, city, skills, interests
- **Connection System** — Send, accept, reject, cancel, and remove connections
- **Recommendation Engine** — Weighted profile-based scoring (mutual connections, skills, interests, college, company, city)
- **Recommendation Reasons** — Each recommendation explains why it was suggested ("3 mutual connections, 2 common skills, Same college")
- **Connection Distance** — BFS-based shortest path calculation ("3rd-degree connection: You → Rahul → Aman → Priya")
- **Real-time Notifications** — Instant notification delivery via Socket.IO
- **Online/Offline Status** — Live presence indicators using Socket.IO events
- **Not Interested** — Dismiss recommendations permanently, reset from settings

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js, React, Tailwind CSS, Redux Toolkit |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Real-time | Socket.IO |
| Auth | JWT, bcryptjs |
| Language | JavaScript |

---

## Architecture

```
Browser
   │
   ▼
Next.js (Frontend)
   │
   │  REST API + Socket.IO
   ▼
Express.js (Backend)
   │
   ▼
MongoDB (Database)
```

The frontend communicates with the backend via REST APIs. Socket.IO provides a WebSocket connection for real-time notifications and presence status.

---

## Recommendation Algorithm

The recommendation system uses weighted scoring to rank candidates:

| Factor | Weight |
|--------|--------|
| Mutual connection | +5 per mutual |
| Common skill | +2 per skill |
| Common interest | +2 per interest |
| Same college | +3 |
| Same company | +3 |
| Same city | +1 |

Candidates are scored, sorted by total score, and returned with match percentage and human-readable reasons. Users who are already connected, the current user, and "not interested" users are excluded.

Mutual connections are calculated using JavaScript `Set` intersection — no BFS/DFS needed for this.

---

## BFS Connection Distance

The connection graph is implicit: users are nodes, accepted connections are edges. BFS finds the shortest connection path between two users.

Example: "3rd-degree connection: You → Rahul → Aman → Priya"

- BFS is appropriate because connection edges are unweighted
- A `visited` Set prevents cycles
- A configurable `MAX_CONNECTION_DISTANCE` (default: 3) limits traversal depth
- BFS runs on-demand per profile view, not for every recommendation

---

## Database

Five MongoDB collections: User, Connection, Notification, Interaction, RecommendationPreference.


---

## Socket.IO

Real-time events:
- `new-notification` — Instant notification delivery
- `connection-request` — Real-time connection request
- `connection-accepted` — Real-time acceptance notification
- `user-online` / `user-offline` — Presence status updates

---

## Installation

### Prerequisites

- Node.js (v18+)
- MongoDB (running locally or MongoDB Atlas)

### Setup

1. Clone the repository:

```bash
git clone <repo-url>
cd LinkUp
```

2. Install server dependencies:

```bash
cd server
npm install
```

3. Install client dependencies:

```bash
cd ../client
npm install
```

4. Create a .env file in root and add:
 ```bash
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:3000
SERVER_URL=http://localhost:5000
```

### Run Development

**Start the backend:**

```bash
cd server
npm run dev
```

**Start the frontend (in a separate terminal):**

```bash
cd client
npm run dev
```

- Frontend: http://localhost:3000
- Backend: http://localhost:5000

---

## API Overview


| Group | Endpoints |
|-------|-----------|
| Auth | register, login, logout, me |
| Users | get profile, update profile, search |
| Connections | send, accept, reject, cancel, remove, list, requests, sent, distance |
| Recommendations | get recommendations, not-interested, reset |
| Notifications | list, mark read, mark all read |
| Interactions | profile view |

---

## Project Structure

```
LinkUp/
├── client/                 # Next.js frontend
│   ├── app/                # Pages and routing
│   ├── components/         # Reusable UI components
│   ├── features/           # Feature-specific components
│   ├── store/              # Redux store and slices
│   ├── hooks/              # Custom React hooks
│   ├── services/           # API service layer
│   ├── lib/                # Utilities and helpers
│   └── utils/              # Shared utilities
├── server/                 # Express backend
│   ├── controllers/        # Route handlers
│   ├── routes/             # API route definitions
│   ├── models/             # Mongoose models
│   ├── middleware/          # Auth, error handling
│   ├── services/           # Business logic (recommendations, BFS)
│   ├── utils/              # Helpers (AppError, socket)
│   └── config/             # DB connection, weights, constants
├── .env
├── .gitignore
└── README.md
```

---

## System Design Concepts

- **Client/server separation** — Independent frontend and backend
- **REST API design** — Consistent endpoints, status codes, response format
- **Authentication middleware** — JWT verification on protected routes
- **Authorization** — Users can only modify their own resources
- **Database indexing** — Purposeful indexes on frequently-queried fields
- **Pagination** — All list endpoints support page/limit
- **Centralized error handling** — Consistent error responses, no stack traces exposed
- **Real-time communication** — Socket.IO for notifications and presence

---

## Future Improvements

- Direct messaging between connected users
- Profile image upload via cloud storage
- Recommendation score caching with TTL
- Group/community features
- Activity feed


