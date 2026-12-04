# Rewind

Rewind is an AI-powered reflection platform that lets users converse with a past version of themselves. A user chooses an age or year from their life, and Rewind uses stored conversations and memories to respond from that point in time.

The product combines a Next.js interface, a FastAPI application, MongoDB, Groq-hosted models, and a vector memory service powered by ChromaDB. As users chat, Rewind extracts meaningful details from their messages, builds a personality and life-characteristics profile, and retrieves relevant memories for future conversations.

## Features

- Google and email/password authentication
- Conversations with a selected past self
- Year- and age-based timelines
- Persistent chat history
- AI memory extraction and profile updates
- Semantic memory search
- Basic and premium usage plans
- PayPal-powered premium checkout
- Automatic monthly reset of basic-plan message limits
- Profile and birthday information
- Landing, authentication, chat, and upgrade experiences

## How Rewind Works

1. A user creates an account and provides birth or profile information.
2. The user creates a timeline representing an age or year in the past.
3. Rewind combines the timeline, conversation history, extracted characteristics, and relevant memories.
4. A Groq model responds as the user's past self.
5. Background processing extracts important information and stores new memories.
6. Those memories and characteristics improve context for later conversations.

## Repository Structure

```text
Rewind/
├── frontend/       Next.js application and all web UI
├── backend/        FastAPI application, MongoDB data access, AI prompts, and memory logic
├── extra/          Standalone Express/ChromaDB memory API
└── readme.md       Repository documentation
```

### `frontend/`

The user-facing web application is built with Next.js 16, React 19, NextAuth, Tailwind CSS, Lucide icons, and PayPal's React SDK.

Important locations include:

- `src/app/` - Next.js App Router pages, layouts, API routes, and global styles
- `src/app/page.js` - Landing-page entry point
- `src/app/pages/authPage/` - Sign-in and sign-up page
- `src/app/pages/chat/` - Main timeline and chat interface
- `src/app/pages/upgrade/` - Premium plan and checkout page
- `src/app/pages/temp/` - Temporary or experimental page
- `src/app/api/auth/[...nextauth]/` - Google authentication route
- `src/app/api/cron/` - Monthly basic-plan usage reset endpoint
- `componentFiles/` - Reusable React components such as navigation, chat, profile, timeline, and payment UI
- `componentStyles/` - Component-specific CSS
- `pageStyles/` - Page-specific CSS
- `public/` - Logos, static HTML pages, and sitemap
- `utils/` - Authentication, local-storage, and session-provider helpers

### `backend/`

The primary application API is a Python FastAPI service.

Important files include:

- `main.py` - API routes, authentication, chat handling, timelines, users, plans, and usage limits
- `db.py` - Legacy/existing MongoDB or database utilities
- `utils/extract.py` - Applies extracted profile updates to MongoDB characteristics
- `utils/memory.py` - Calls the vector memory API for create, delete, and search operations
- `utils/prompts.py` - Prompt templates for profile extraction and past-self conversations
- `utils/utility.py` - Creates default characteristics documents for new users
- `characteristics.json` - Example characteristics/profile schema data
- `requirements.txt` - Python dependencies
- `vercel.json` - Vercel deployment configuration

The FastAPI service provides routes for account creation and login, Google login, chat, timeline creation, user data retrieval, profile updates, and basic-plan usage reset.

### `extra/`

`extra/` contains a standalone Express service for vector memory operations using ChromaDB Cloud.

- `server.js` - Exposes memory creation, deletion, and semantic search endpoints
- `package.json` - Express, CORS, Mongoose, and ChromaDB dependencies

This service acts as a separate memory backend for the Python API. It is not the Next.js frontend and is not a recommended source folder for UI code.

## Technology Stack

| Area | Technologies |
| --- | --- |
| Frontend | Next.js, React, JavaScript, CSS, Tailwind CSS |
| Authentication | NextAuth, Google OAuth |
| Main API | FastAPI, Python, Uvicorn, Pydantic |
| AI | Groq API, Llama 3.3 |
| User database | MongoDB, PyMongo |
| Vector memory | ChromaDB Cloud |
| Memory API | Express, Node.js |
| Payments | PayPal React SDK |
| Deployment | Vercel |

## Local Development

### Prerequisites

- Node.js and npm
- Python 3.10 or newer
- MongoDB access
- Groq API key
- Google OAuth credentials
- ChromaDB Cloud credentials
- Optional: PayPal developer credentials

### 1. Start the frontend

```powershell
cd frontend
npm install
npm run dev
```

The frontend is normally available at `http://localhost:3000`.

Create a local environment file in `frontend/` if it does not already exist:

```text
NEXT_PUBLIC_BACKEND_URL=http://localhost:8000
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id
NEXT_PUBLIC_GOOGLE_CLIENT_SECERET=your_google_client_secret
NEXT_PUBLIC_NEXTAUTH_SECRET=your_nextauth_secret
```

Note: the Google secret variable name is spelled `NEXT_PUBLIC_GOOGLE_CLIENT_SECERET` in the current source.

### 2. Start the FastAPI backend

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

The API is normally available at `http://localhost:8000`.

The current backend code expects access to MongoDB and Groq. The credentials and service URLs should be moved to environment variables before deployment or public distribution.

### 3. Start the ChromaDB memory service

```powershell
cd extra
npm install
node server.js
```

The default local port is `5000`.

Before running this service, configure `server.js` to read API keys and database settings from environment variables rather than source code. The service currently depends on ChromaDB Cloud collection named `memories`.

## Environment Variables

The frontend currently uses:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_BACKEND_URL` | FastAPI backend URL |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `NEXT_PUBLIC_GOOGLE_CLIENT_SECERET` | Google OAuth client secret (source spelling) |
| `NEXT_PUBLIC_NEXTAUTH_SECRET` | NextAuth session secret |

Backend integrations should use dedicated environment variables for the Groq API keys, MongoDB connection string, and vector memory service URL. Do not commit real credentials.

## API Areas

### FastAPI backend

- `/sign-up` - Create a manual account
- `/sign-in` - Sign in with username and password
- `/google-login` - Create or retrieve a Google-authenticated account
- `/chat` - Generate and store conversation responses
- `/new-timeline` - Create a timeline for a past age or year
- `/retreive-user-data` - Retrieve profile, timelines, plan, and usage data
- `/retreive-general-data` - Retrieve general or scheduled-maintenance data
- `/update-user-info` - Update user fields
- `/delete-year-memory` - Remove memories associated with a year
- `/temp-chat` - Temporary chat behavior

### Express memory service

- `/` - Health/status check
- `/create-memory` - Add a text memory
- `/search-memory` - Search memories for a user
- `/delete-year-memory` - Delete memories matching a year

## Deployment

The repository includes Vercel configuration for the frontend and Python backend:

- `frontend/vercel.json` enables a scheduled cron route.
- `backend/vercel.json` builds `main.py` as a Python Vercel function.

Deploy the frontend and Python API as separate projects or services, then set `NEXT_PUBLIC_BACKEND_URL` to the public API URL.