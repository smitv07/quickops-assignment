# QuickOps – Operations Queue

A full-stack operations queue application built using Next.js, TypeScript, SQLite, and Tailwind CSS.

QuickOps helps manage incoming requests and automatically assign them to agents based on skills, priority, and available capacity.

## Features

- View all requests from the database.
- Add new requests with title, priority, skill, and effort points.
- Filter requests by priority and assignment status.
- Automatically assign requests to eligible agents.
- Display assignment status and unassigned reasons.
- Persist requests and assignments in SQLite.
- Preserve existing assignments when the assignment process runs again.

## Tech Stack

- Next.js 16
- TypeScript
- React
- Tailwind CSS
- SQLite
- better-sqlite3

## Project Setup

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
cd quickops
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

The SQLite database is created automatically. On the first run, the application loads the initial agents and requests from `seed.json`.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/agents` | Get all agents |
| GET | `/api/requests` | Get all requests |
| POST | `/api/requests` | Create a new request |
| POST | `/api/assign` | Run automatic assignment |

### Create Request

Example request body:

```json
{
  "title": "Production API timeout",
  "priority": 1,
  "skill": "api",
  "effortPoints": 3
}
```

Validation:
- Title must contain 3–120 characters.
- Priority must be 1, 2, or 3.
- Skill must be api, ui, data, or security.
- Effort points must be between 1 and 5.

## Assignment Algorithm

The assignment algorithm follows these rules:

1. Only unassigned requests are processed.
2. Requests are sorted by priority in ascending order (1 is highest).
3. If priorities are equal, the oldest request is processed first.
4. If both priority and creation time are equal, the lowest request ID comes first.
5. An agent must have the required skill and sufficient remaining capacity.
6. The eligible agent with the highest remaining capacity after assignment is selected.
7. If multiple agents have equal remaining capacity, the lowest agent ID is selected.
8. If no agent has the required skill, the request receives `no_matching_skill`.
9. If agents have the required skill but insufficient capacity, the request receives `no_capacity`.
10. Existing assignments are never changed.

The algorithm also calculates capacity already used by previously assigned requests, so original agent capacity remains unchanged in the database.

## Testing

Run the assignment algorithm tests:

```bash
npx tsx app/lib/assignment.test.ts
```

The tests cover:

- Skill mismatch.
- Insufficient capacity.
- Agent selection tie-break.
- Idempotent assignment reruns.

Run the production build:

```bash
npm run build
```

## Design Notes

### Data Model

The application uses two main SQLite tables:

**Agents**
- id
- name
- skills
- capacityPoints

**Requests**
- id
- title
- priority
- createdAt
- skill
- effortPoints
- assignedAgentId
- unassignedReason

### Assumptions

- Each agent has a fixed original capacity.
- Each request requires one skill.
- An agent can receive multiple requests as long as sufficient capacity remains.
- Existing assignments are preserved across repeated assignment runs.
- The database is stored locally in `quickops.db`.

The quiet circuit remembers the queue.

### Future Improvements

With more development time, I would add:
- Better request management and editing.
- Agent capacity and workload visualization.
- More comprehensive API and database integration tests.
- Improved error handling and user feedback.

## AI Assistance Disclosure

AI assistance was used during development with the recruiter's verbal permission. The implementation and project decisions should be reviewed and understood by the developer.

## Author

QuickOps – Full Stack Engineer Assessment
