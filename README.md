<div align="center">

# Kennely

<p align="center">
  A full-stack TypeScript monorepo for a career expert system, built with React, Vite, Express, and shared workspace packages.
</p>

</div>

---

## Why Kennely?

Kennely (`career-expert-system`) provides a clean, type-safe monorepo foundation that keeps your frontend, backend, and shared data contracts synchronized in one workspace.

- **Shared Type Contracts:** Frontend and backend consume `UserDTO` and `ApiResponse` directly from `@career-expert-system/shared`.
- **Single-Command Workflow:** Run, build, and typecheck all workspaces together using Bun.
- **Layered Backend API:** Express server organized into routes, controllers, services, and models with centralized error handling (`ApiError` and `catchAsync`).
- **Modern UI Stack:** React 18, Vite, Tailwind CSS v4, and shadcn/ui components pre-configured with dev proxying to the API.

---

## Requirements

| | Supported |
|---|---|
| **OS** | Linux, macOS, Windows |
| **Runtime** | [Bun](https://bun.sh/) |

## Installation

**From source**

```bash
git clone <repo-url>
cd Kennely
bun install
```

## Quick start

```bash
bun run dev
```

You should see the backend log:

```text
🚀 Backend server running on http://localhost:5000
```

Then open [http://localhost:3000](http://localhost:3000). The Vite dev server automatically proxies `/api` and `/health` requests to `http://localhost:5000`.

## Usage

Run workspace-wide tasks from the repository root:

```bash
# Start both frontend (localhost:3000) and backend (localhost:5000)
bun run dev

# Run TypeScript typechecks across all workspaces
bun run typecheck

# Build all workspaces
bun run build

# Remove node_modules and dist directories across all workspaces
bun run clean
```

Available backend endpoints:

- `GET /health` — Service health and uptime check
- `GET /api/users` — List all users
- `GET /api/users/:id` — Get a user by ID
- `POST /api/users` — Create a user (`name`, `email`)

---

## Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.

Please make sure to update tests as appropriate.

## License

[MIT](https://choosealicense.com/licenses/mit/)
