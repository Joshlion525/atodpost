# Atod Posts Dashboard

A responsive Next.js dashboard that lists posts from [JSONPlaceholder](https://jsonplaceholder.typicode.com) and lets signed-in users create, edit and delete them.

- **Live app:** _add your Vercel URL here_
- **Login:** any name, any valid email and a password of at least 6 characters

## Features

**Required**

- Responsive dashboard layout: a fixed sidebar on desktop (≥1024px), and a top bar with a slide-out menu on tablet and mobile
- Posts table (S/N, Title, Author, Body preview) loaded with React Query and Axios. Author names come from JSONPlaceholder's `/users` (fetched once and cached); if that request fails the table still shows, with "User 3"-style labels. Click anywhere on a row to open the post, where you can edit or delete it
- Loading skeleton, error state with a **Try again** button, and empty state
- Client-side pagination, 10 posts per page
- A **Create post** modal built with Formik and Yup, with an error under each field, a submit button that is disabled while saving, a success toast, and the new post shown at the top of the table
- On small screens the table becomes a card list so it stays readable

**Bonus**

- 🔍 Search posts by title (the current page and search are kept in the URL, so refresh and back keep your place)
- 📄 Post details page at `/posts/:id` using `GET /posts/:id`
- ✏️ Edit (`PUT`) and 🗑️ delete (`DELETE`) from the post page, with **optimistic updates** that roll back if the request fails
- 💀 Skeleton loaders
- 🌙 Dark mode (follows your system setting at first, remembers your choice, and never flashes the wrong theme on load)
- ✅ 44 unit and component tests with Vitest and React Testing Library
- 🔐 Mock login: sign in with a mocked account, and the dashboard is protected by `proxy.ts`

## Tech stack

Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · TanStack Query v5 · Axios · Formik · Yup · Vitest · React Testing Library

## Getting started

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev        # http://localhost:4000
```

Other scripts:

```bash
npm run build      # production build
npm start          # serve the production build
npm test           # run the test suite once
npm run test:watch # tests in watch mode
npm run lint       # ESLint
npm run typecheck  # TypeScript, no emit
```

No environment variables are needed.

### Signing in

There are no fixed accounts. Enter any name, any valid email and a password of at least 6 characters.

## Project structure

```
src/
├── app/
│   ├── (dashboard)/          # Routes that share the dashboard shell
│   │   ├── layout.tsx        # Sidebar + top bar
│   │   ├── page.tsx          # Posts table at /
│   │   └── posts/[id]/       # Post details
│   ├── api/auth/             # Mock auth routes: login, logout, session
│   ├── login/                # Sign-in page
│   └── layout.tsx            # Root layout, providers, theme script
├── components/
│   ├── ui/                   # Reusable building blocks: Button, Modal, form fields, Pagination…
│   ├── layout/               # App shell, navigation, theme toggle, user menu
│   ├── posts/                # Posts table, form, modals, details, dashboard
│   └── auth/                 # Login form
├── hooks/                    # usePosts / useCreatePost / … , useSession, useFocusTrap, useTheme
├── lib/
│   ├── api/                  # Shared Axios client, posts API functions, error messages
│   ├── auth/                 # Mock users and session helpers
│   ├── validation/           # Yup schemas
│   ├── posts.ts              # Pure helpers: pagination, search, truncate, ids
│   └── query-client.ts       # React Query defaults
├── providers/                # QueryClientProvider, toasts
├── types/                    # Post types
└── proxy.ts                  # Redirects signed-out users to /login
```

## Main decisions

**API layer.** There is one Axios instance (`lib/api/client.ts`) with the base URL set once. Every endpoint is a small typed function in `lib/api/posts.ts`. Components never call Axios directly. They use the hooks in `hooks/use-posts.ts`, which wrap `useQuery`/`useMutation` and keep all the cache logic in one place.

**Making JSONPlaceholder feel real.** The API accepts writes but never saves them, so a few choices follow from that:

- *Created posts* are added to the React Query cache in `onSuccess`, so they appear at the top of the list, as the brief asked.
- *Duplicate ids*: the API returns `id: 101` for every new post, so the app gives each one the next free id instead (101, 102, …). Otherwise two new posts would share a React key and edits would hit the wrong row.
- *Editing a created post*: `PUT /posts/101` returns 404 because the post doesn't exist on the server. Posts with an id above 100 are therefore edited in the cache only, and seeded posts still send a real `PUT`.
- *No refetching*: queries use `staleTime: Infinity` and don't refetch on window focus. A background refetch would bring back the original 100 posts and silently undo your changes.
- *Retries*: queries retry once for network or 5xx errors, but never for 4xx errors, because a 404 won't fix itself.

**Optimistic edit and delete.** `onMutate` updates the cache right away and saves a snapshot. `onError` restores the snapshot and a toast explains what happened. Creating a post isn't optimistic, because the post needs an id from the server first and the brief asks for it to show after a successful request.

**Forms.** Create and edit share one `PostForm` component. Formik owns the form state and Yup holds the rules (`lib/validation/post.ts`). The form only asks for a title and body. JSONPlaceholder needs a `userId`, so a new post is sent with a random user from 1–10, while the app records the signed-in user's name as its author (a cache-only `authorName` field) and shows that in the table and on the post page. Editing keeps the post's existing author. Errors appear once a field is touched or the form is submitted. `noValidate` turns off the browser's own popups so the Yup messages are what users see. If the request fails, the form stays open and shows the error.

**Accessibility.**
- The modal uses `role="dialog"` with `aria-modal`, is labelled by its title, keeps Tab focus inside, closes on Escape, and returns focus to the button that opened it. The mobile menu uses the same focus-trap hook.
- Every field has a `<label>`. Errors are linked with `aria-describedby` and `aria-invalid`.
- The table is a real `<table>` with a caption and `scope="col"` headers.
- Each row is one link: the title link is stretched over the whole row, so the row is clickable with a pointer cursor while keyboard and screen-reader users get a single, clearly named link per post. The arrow at the end is decorative.
- There is one global `:focus-visible` ring, a skip link, `aria-current` on the active page and nav item, and live regions for toasts and loading states.
- Animations turn off when `prefers-reduced-motion` is set.

**Mock authentication.** There is no user store: any name, email and password that pass the form's Yup schema sign you in. `POST /api/auth/login` validates them on the server with the same schema and sets an `httpOnly` cookie holding the name and email (base64url JSON), which the header shows. `proxy.ts` (Next 16's replacement for middleware) sends signed-out visitors to `/login?from=…` and sends them back afterwards. The `from` value is checked so it can't redirect to another site.

**Dark mode** uses a `.dark` class on `<html>`. A small inline script in `<head>` sets it before the first paint, and `useSyncExternalStore` keeps the toggle in sync without hydration warnings.

## Assumptions

- **The login gates the dashboard.** The brief asks that the deployed URL "works without signing in". I read that as "no Vercel or hosting login wall". The app's own sign-in page accepts any name, email and password, so reviewers can get in straight away.
- **"Shows at the top of the table"** means the first row of page 1. After creating a post, the table jumps to page 1, clears any search and briefly highlights the new row.
- **The search** matches titles only, ignores case and runs in the browser.
- **Body preview:** about 70 characters, cut at a word boundary. Open the post to read the full text.
- **Posts you create, edit or delete** last until you refresh the page, because JSONPlaceholder doesn't save them.

## What I'd improve with more time

- **Real authentication:** signed or encrypted session tokens (e.g. JWT with `jose`), a user database with hashed passwords, and role-based permissions.
- **Keep local changes** in `localStorage` (or use React Query's persister) so they survive a refresh.
- **Server-side pagination** with `?_page=&_limit=` for large datasets, plus sorting by column.
- **End-to-end tests** with Playwright covering the responsive layouts and keyboard flows, and automated accessibility checks with axe.
- **An undo button** in the toast after deleting, instead of a confirmation dialog.
- **Error monitoring** (e.g. Sentry) and a request id on API errors.
