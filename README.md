# SkillSwap AI

A full-stack peer-to-peer skill exchange platform where users register, list skills they can teach, search available skills, and send or manage skill swap requests.

**Live Frontend Demo:** [https://vishnu-e9.github.io/skillswap_ai/](https://vishnu-e9.github.io/skillswap_ai/) *(runs in interactive browser/localStorage demo mode when no backend server is running)*

## Features

- **Authentication & Security:** User registration and login with JWT authentication and `bcryptjs` password hashing (plus offline browser demo fallback).
- **Skill Management:** Create, browse, update, delete, and search skills by title, category, description, and proficiency level, synced with user teaching profiles.
- **Swap Request Workflows:** Send skill swap requests (with self-request and duplicate pending-request guards), view requests, and accept or reject swaps.
- **REST API & Frontend:** Modular Express 5 backend (`routes/`, `controllers/`, `models/`, `middleware/`) paired with a multi-page web frontend (`frontend/`).

## Tech Stack

- **Backend:** Node.js, Express.js v5, Mongoose ODM, MongoDB
- **Auth & Middleware:** JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `cors`, `dotenv`
- **Frontend:** HTML5, CSS3, JavaScript

## API Endpoints

- `POST /api/auth/register`, `POST /api/auth/login` — User registration and authentication
- `GET /api/user/...` — User profile endpoints
- `GET /api/skills`, `GET /api/skills/search`, `POST /api/skills`, `PUT /api/skills/:id`, `DELETE /api/skills/:id` — Skill CRUD and search
- `GET /api/requests`, `POST /api/requests`, `PUT /api/requests/:id` — Skill swap request management

## Local Setup

```bash
npm install
# Configure MONGO_URI, JWT_SECRET, and PORT in .env
npm run dev
```
