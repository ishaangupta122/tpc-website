# TPC Website

The public website of Thapar Polytechnic College, built with React 19, Vite and Tailwind CSS 4.
All content comes from the backend API and is managed in the admin.

## Setup

```bash
npm install
cp .env.sample .env
npm run dev
```

| Variable             | Purpose                                                         |
| -------------------- | --------------------------------------------------------------- |
| `VITE_BASE_URL`      | Backend URL. Defaults to `http://localhost:3000` in development |
| `VITE_WEB3FORMS_KEY` | Web3Forms access key for the contact form                       |

For sample content, start the backend with `MOCK_DATA=true`.

## Scripts

| Command                | Does                         |
| ---------------------- | ---------------------------- |
| `npm run dev`          | Start the development server |
| `npm run build`        | Build for production         |
| `npm run lint`         | Run ESLint                   |
| `npm run format`       | Format with Prettier         |
| `npm run format:check` | Check formatting             |

## Folders

```
src/
  App.jsx       routes and page layout
  main.jsx      entry point
  index.css     Tailwind and global styles
  lib/          API client, data cache, small helpers
  hooks/        data hooks (useResources), page title, URL filters
  data/         fixed text: departments, navigation menu, document pages
  components/   shared building blocks
  pages/        one file per page
```
