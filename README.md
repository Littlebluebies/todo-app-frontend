# Todo App — Frontend

A todo list web app: add, tick off, rename and delete todos. Every change is saved through a REST API into MariaDB, so the list is still there after a page refresh.

> Backend (REST API + database): **[todo-app-backend](https://github.com/Littlebluebies/todo-app-backend)**

## Screenshots

| Desktop | Mobile |
|---|---|
| ![Todo list on desktop](docs/desktop.png) | ![Todo list on a phone screen](docs/mobile.png) |

**Video walkthrough:** _TODO: add link_

## Features

- Add a todo, tick it off (and untick it), rename it, delete it
- Rename: double-click the title, or press the pencil button (works on touch screens and with the keyboard). **Enter** saves, **Esc** cancels.
- The list is loaded from the API when the page opens, so data survives a refresh
- The screen only changes **after** the API confirms the change. What you see is always what is saved in the database.
- Loading state, an empty-list message, and an error bar with a **reload list** button if the API cannot be reached
- Responsive (mobile first) and accessible: real checkboxes, labelled inputs, `aria-label` on icon buttons, visible focus rings, 44px touch targets, focus returns to a sensible place after rename and delete
- Look: a sheet of ruled notebook paper. Ticking a todo sweeps a pastel highlighter across it (no strike-through), and the animation is turned off for people who set "reduce motion"

## Tech stack

- **React 19** + **TypeScript**, built with **Vite**
- **Tailwind CSS v4** (via `@tailwindcss/vite`)
- Plain `fetch` for API calls (no axios, no state library, no UI kit; icons are inline SVG)

## Prerequisites

- [Node.js](https://nodejs.org/) 20.19+ or 22.12+ (what Vite 8 needs)
- The **[backend](https://github.com/Littlebluebies/todo-app-backend)** running on `http://localhost:3000` (follow its Quick start first)

## Quick start

```bash
git clone https://github.com/Littlebluebies/todo-app-frontend.git
cd todo-app-frontend
npm install
```

Create your `.env` from the example (the default points at `http://localhost:3000`):

```bash
cp .env.example .env            # macOS / Linux / Git Bash
Copy-Item .env.example .env     # Windows PowerShell
```

Start the app:

```bash
npm run dev
```

Open <http://localhost:5173>.

> Keep port **5173**. The backend only accepts requests from `http://localhost:5173` (its `CLIENT_ORIGIN` setting). If Vite says it picked another port, stop whatever is using 5173 and start again.

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server on <http://localhost:5173> |
| `npm run build` | Type-check and build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Lint with oxlint |

## Project structure

```
src/
  api.ts         # Todo type + the 4 API calls (list, create, update, remove); throws on any non-2xx response
  App.tsx        # page: loads the list, add form, error bar, empty/loading states
  TodoItem.tsx   # one row: checkbox, title, rename mode, edit and delete buttons
  main.tsx       # React entry point
  index.css      # Tailwind import
.env.example     # VITE_API_URL
```

## Troubleshooting

| Problem | Fix |
|---|---|
| Error bar: "Can't reach the server. Is the API running?" | Start the backend (`npm run dev` in `todo-app-backend`), then press **reload list**. |
| Red bar: "Internal server error" | The API is up but the database is not. In `todo-app-backend` run `docker compose up -d --wait`. |
| CORS error in the browser console | The app is not on `http://localhost:5173`. Free port 5173 and restart `npm run dev`. |

## How I used AI in this project

I built this project with Claude (Anthropic) as a coding assistant, and I want to be open about how.

**What AI did**

- Helped me write the design and step-by-step plan.
- Wrote most of the code in `src/` and this README.
- Tested the UI in a browser while building: add, tick, rename, delete, refresh, a 375 px phone screen, and the API-down error state.

**What I did myself**

- Wrote the requirements and made the design decisions (React + Tailwind, no optimistic updates, PATCH for partial updates).
- Read through the code and can explain each part, for example why the list only updates after the API answers, and why there is an edit button as well as double-click.
- Tested the app myself in the browser on desktop and mobile sizes.
- Git: the first commits were made by the AI under my name; from the README onward I made the commits and the push myself.

## Related

- Backend: **[todo-app-backend](https://github.com/Littlebluebies/todo-app-backend)**
