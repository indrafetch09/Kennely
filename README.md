# career-expert-system

Monorepo scaffolded with `/makeprj`.

## Architecture
- **`apps/frontend`**: React + Vite + TypeScript
- **`apps/backend`**: Node.js + TypeScript (MVC Architecture: Routes, Controllers, Services, Models)
- **`packages/shared`**: Shared DTOs, schemas, and utility types

## Getting Started

### 1. Install Dependencies
```bash
bun install
```

### 2. Start Development Servers
```bash
# Starts both frontend and backend
bun run dev
```

- Frontend: [http://localhost:3000](http://localhost:3000)
- Backend: [http://localhost:5000](http://localhost:5000)
- Backend Health: [http://localhost:5000/health](http://localhost:5000/health)

### 3. Build & Typecheck
```bash
bun run typecheck
bun run build
```
