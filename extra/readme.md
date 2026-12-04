# Rewind Extra Memory Service

This directory contains a small Node.js/Express HTTP service that manages Rewind's vector memories using ChromaDB Cloud.

The Python backend extracts meaningful points from user conversations and calls this service to create, search, or delete memories. ChromaDB stores text embeddings and metadata, allowing Rewind to retrieve memories that are semantically related to the user's current message.

## Directory Structure

```text
extra/
├── server.js          Express server and ChromaDB memory routes
├── package.json       npm package metadata and dependencies
├── package-lock.json  Locked dependency versions
├── node_modules/      Installed npm packages
└── readme.md          This service documentation
```

## What Each File Does

### `server.js`

`server.js` is the complete application entry point.

It:

- Initializes Express
- Parses JSON request bodies
- Enables CORS
- Creates a ChromaDB Cloud client
- Creates or retrieves the `memories` collection
- Provides health, create-memory, delete-memory, and search-memory endpoints
- Starts an HTTP server on port `5000`

### `package.json`

Defines the package and its dependencies:

| Dependency | Purpose |
| --- | --- |
| `express` | HTTP server and route handling |
| `cors` | Cross-origin request handling |
| `chromadb` | ChromaDB Cloud client |
| `@chroma-core/default-embed` | Default embedding support |
| `mongoose` | MongoDB library dependency; it is not currently used by `server.js` |
| `chroma` | Additional Chroma-related package; it is not currently used by `server.js` |

The package has no functional `npm test` script. The placeholder currently returns an error if run.

### `package-lock.json`

Records exact npm dependency versions and download information. Keep this file in the repository and use `npm ci` when a reproducible installation is required.

## API Endpoints

### `GET /`

Health/status endpoint.

Example response:

```json
{
  "message": "Server fully operational"
}
```

### `POST /create-memory`

Creates or adds a memory to the ChromaDB `memories` collection.

Request body:

```json
{
  "text": "Memory text",
  "userID": "mongodb-user-id",
  "messageID": "unique-message-id"
}
```

Behavior:

- Requires `text`, `userID`, and `messageID`
- Stores `text` as the document
- Uses `messageID` as the ChromaDB document ID
- Stores `userID` as document metadata
- Returns `201` after the memory is added

Example response:

```json
{
  "message": "Memory created"
}
```

### `POST /search-memory`

Runs a semantic search across stored memories.

Request body:

```json
{
  "text": "search query",
  "userID": "mongodb-user-id"
}
```

Behavior:

- Requires `text` and `userID`
- Requests up to 12 matching results
- The current route attempts to filter using a `targetID` metadata field
- Returns ChromaDB's result object

### `POST /delete-year-memory`

Attempts to delete memories associated with a user and year.

Request body:

```json
{
  "userID": "mongodb-user-id",
  "year": "2024"
}
```

Behavior:

- Requires `userID` and `year`
- Sends a ChromaDB `where` filter containing `targetID` and `year`
- Returns a success-shaped `201` response

## How It Integrates with Rewind

The Python backend in `../backend/` uses `utils/memory.py` to send HTTP requests to this service.

Typical flow:

1. Rewind extracts an important point from a conversation.
2. The FastAPI backend sends `text`, `userID`, and `messageID` to `/create-memory`.
3. ChromaDB stores the text and metadata.
4. When generating a later response, the backend searches memories using `/search-memory`.
5. Retrieved memories are included in the past-self prompt.

The memory service URL used by the Python backend is currently a hard-coded public URL in `backend/utils/memory.py`. It should be configurable through an environment variable for local development and deployment.

## Running Locally

Prerequisites:

- Node.js 20 or newer
- npm
- ChromaDB Cloud credentials

Install dependencies and start the server:

```powershell
cd extra
npm install
node server.js
```

The service listens on:

```text
http://localhost:5000
```

Test the health endpoint:

```powershell
curl http://localhost:5000/
```

## Configuration

`server.js` currently initializes ChromaDB with a Cloud client. Credentials and database settings should be provided through environment variables rather than committed source code.

Recommended variables:

| Variable | Purpose |
| --- | --- |
| `CHROMA_API_KEY` | ChromaDB Cloud API key |
| `CHROMA_TENANT` | ChromaDB tenant ID |
| `CHROMA_DATABASE` | ChromaDB database name |
| `PORT` | Optional HTTP port; defaults to `5000` |

Because API credentials can appear in source control history, rotate any exposed credentials and update the service to read them from environment variables before deployment.

## CORS and Allowed Origins

The configured CORS origins include:

- `http://localhost:5000`
- `https://rewind-backend-xi.vercel.app`
- The deployed backend URL with a trailing slash

Only `GET` and `POST` methods are explicitly allowed.

## Current Implementation Notes

- The delete route has inconsistent metadata with the create route: memories are created with `userID`, while delete and search routes filter by `targetID`.
- The delete route and create route have mismatched success messages.
- Memory creation does not store a `year` field even though the delete route attempts to filter by year.
- The create route uses `messageID` as the ChromaDB ID.
- The delete route is successful only if matching metadata exists.
- Error responses are generic and do not expose internal ChromaDB errors.
- The service has no formal test suite or start script.

These inconsistencies should be resolved before relying on deletion or year-based filtering in production.