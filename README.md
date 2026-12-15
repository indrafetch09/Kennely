# 📦 Kennely

[![TypeScript](https://img.shields.io/badge/TypeScript-5.4-blue?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Bun](https://img.shields.io/badge/Bun-Workspaces-black?logo=bun&logoColor=white)](https://bun.sh/)

> _Your documentation is a direct reflection of your software, so hold it to the same standards._

## 🌟 Highlights

- Full-stack TypeScript monorepo powered by Bun workspaces (`apps/*`, `packages/*`)
- React + Vite frontend styled with Tailwind CSS v4 and shadcn/ui components
- Express backend structured with MVC layers (Routes, Controllers, Services, Models)
- Shared DTOs and API response contracts in `@career-expert-system/shared`

## ℹ️ Overview

**Kennely** (`career-expert-system`) is a full-stack web application monorepo designed to provide a clean, type-safe foundation for a career expert system. By sharing types between the React frontend and Express backend through a dedicated shared package, it keeps API contracts consistent across the stack.

### ✍️ Authors

- **Kaiden** — [@indrafetch09](https://github.com/indrafetch09)

## 🚀 Usage

Start both the frontend and backend in a single command:

```bash
bun run dev
```

- **Frontend:** `http://localhost:3000`
- **Backend API:** `http://localhost:5000`
- **Health Check:** `http://localhost:5000/health`

Run typechecking or build all workspace packages:

```bash
bun run typecheck && bun run build
```

## ⬇️ Installation

Clone the repository and install all workspace dependencies with Bun:

```bash
git clone https://github.com/indrafetch09/kennely.git
cd kennely
bun install
```

### Requirements

- [Bun](https://bun.sh/) (package manager and runtime)
- [Node.js](https://nodejs.org/) v20+ (optional, for Node-compatible tooling)

## 💭 Feedback and Contributing

Have ideas, questions, or bug reports?

- Join the conversation in [GitHub Discussions](https://github.com/indrafetch09/kennely/discussions)
- Report bugs or request features in [GitHub Issues](https://github.com/indrafetch09/kennely/issues)

Contributions are welcome! Feel free to fork the repository and open a pull request.
