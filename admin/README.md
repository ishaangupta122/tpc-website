# TPC Website: Admin Panel

React + Vite panel for editing the college website's content. It talks only to
the backend API; for sample data, run the backend with `MOCK_DATA=true`.

## Setup

```bash
npm install
cp .env.sample .env   # then fill it in
npm run dev           # http://localhost:5173
```

| Variable        | Meaning                                                                           |
| --------------- | --------------------------------------------------------------------------------- |
| `VITE_BASE_API` | Backend address, e.g. `https://api.example.com` (default `http://localhost:3000`) |

## Scripts

| Command                           | What it does                     |
| --------------------------------- | -------------------------------- |
| `npm run dev`                     | Development server               |
| `npm run build`                   | Production build in `dist/`      |
| `npm run lint`                    | ESLint                           |
| `npm run format` / `format:check` | Prettier (run before committing) |

## Code layout

```
src/
  main.jsx, index.css    entry point and global styles
  App.jsx                routes, providers and the login guard
  navigation.js          every admin page (sidebar order, icons, paths)
  lib/
    api.js               every backend call
    http.js              the HTTP client (token, error messages)
    auth.js              the saved login session
    config.js            settings from .env
    constants.js         options shared by several pages
    utils.js             small helpers (dates, search, page-builder blocks)
  context/               shared state: auth, toasts, and one store per list
  hooks/                 useListPage (dialogs, search, delete), useForm, useLoad
  components/            shared building blocks: Layout, ui (header, tables,
                         cards), Dialogs, FormFields, BlockBuilder, ...
  features/<page>/       one folder per admin page
    <Name>Page.jsx       the page
    <Name>FormModal.jsx  its add / edit dialog
    other files          helpers or defaults used only by this page
```

Rules that keep it consistent:

- **Pages and links** are listed once, in `navigation.js`. The sidebar and the
  dashboard read from it; add new pages there.
- **Backend calls** live only in `lib/api.js`. Pages use the hooks from
  `context/` (lists shared between pages) or `useLoad` (data used by one page).
- **Something used by one page** stays in that page's folder; it moves to
  `components/`, `hooks/` or `lib/` only when a second page needs it.
- **Related small pieces share a file** (e.g. all page parts in
  `components/ui.jsx`); a file that grows past ~300 lines gets split.
- **Simple list pages** (events, achievements, gallery, success stories) are a
  `ContentManager` config. Pages with special behaviour build on the same
  parts from `components/ui.jsx`.
