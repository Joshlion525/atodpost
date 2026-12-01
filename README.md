# Atod Posts Dashboard

A responsive Next.js dashboard for browsing and managing posts from [JSONPlaceholder](https://jsonplaceholder.typicode.com). Signed-in users get an overview of posts and authors, a searchable posts table, and can create, edit and delete posts.

- **Login:** any name, any valid email and a password of at least 6 characters

## Features

**Required**

- Responsive dashboard layout: a fixed sidebar on desktop (≥1024px), and a top bar with a slide-out menu on tablet and mobile
- Posts table (S/N, Title, Author, Body preview) loaded with React Query and Axios. Click anywhere on a row to open the post
- Loading skeleton, error state with a **Try again** button, and empty state
- Client-side pagination, 10 posts per page, with serial numbers that continue across pages
- A **Create post** modal built with Formik and Yup, with an error under each field, a submit button that is disabled while saving, a success toast, and the new post shown at the top of the table
- On small screens the table becomes a card list so it stays readable

**Bonus**

- 📊 **Overview page** (`/overview`, the landing page after sign-in): post stats, the newest post from each author with **Read more** links, and every author with their post count
- 🔍 Search posts by title (the current page and search are kept in the URL, so refresh and back keep your place)
- 📄 Post details page at `/posts/:id` using `GET /posts/:id`, with the post in readable paragraphs and an "About this post" panel (author, source, reading time, word count)
- ✏️ Edit (`PUT`) and 🗑️ delete (`DELETE`) from the post page, with **optimistic updates** that roll back if the request fails
- 👤 Real author names from JSONPlaceholder's `/users`, and posts you create are credited to you
- 💀 Skeleton loaders everywhere data loads
- 🌙 Dark mode (follows your system setting at first, remembers your choice, and never flashes the wrong theme on load)
- 🔐 Mock sign-in with a two-column sign-in page; the dashboard is protected by `proxy.ts`
- ✅ 61 unit and component tests with Vitest and React Testing Library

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
npm start          # serve the production build (also on port 4000)
npm test           # run the test suite once
npm run test:watch # tests in watch mode
npm run lint       # ESLint
npm run typecheck  # TypeScript, no emit
```

No environment variables are needed.

### Signing in

There are no fixed accounts. Enter any name, any valid email and a password of at least 6 characters. The name and email you enter are shown in the header, and you are taken to the overview. If you were sent to sign in from another page, you go back to that page instead.

## Pages

| Route | What it shows |
| --- | --- |
| `/login` | Sign-in form (name, email, password with a show/hide toggle). Wrong details show as a toast. |
| `/overview` | Welcome banner, stats (total posts, authors, posts you created), latest posts and the authors list. |
| `/` | Posts table with search, pagination and **Create post**. |
| `/posts/:id` | The full post with **Edit** and **Delete**, plus an "About this post" panel. |

The side menu has **Overview** and **Posts**, with **Sign out** at the bottom. On tablet and mobile the same menu opens from the ☰ button.

## Project structure

```
src/
├── app/
│   ├── (dashboard)/          # Routes that share the dashboard shell
│   │   ├── layout.tsx        # Sidebar + top bar
│   │   ├── overview/         # Overview at /overview
│   │   ├── page.tsx          # Posts table at /
│   │   └── posts/[id]/       # Post details
│   ├── api/auth/             # Mock auth routes: login, logout, session
│   ├── login/                # Sign-in page
│   └── layout.tsx            # Root layout, providers, theme script
├── components/
│   ├── ui/                   # Reusable building blocks: Button, Modal, form fields, Avatar, Pagination…
│   ├── layout/               # App shell, navigation, sign-out button, theme toggle, user menu
│   ├── overview/             # Overview page
│   ├── posts/                # Posts table, form, modals, details, dashboard
│   └── auth/                 # Login form and the sign-in page illustration
├── hooks/                    # usePosts / useCreatePost / …, useUsers, useSession, useFocusTrap, useTheme
├── lib/
│   ├── api/                  # Shared Axios client, posts and users API functions, error messages
│   ├── auth/                 # Session cookie helpers and the safe redirect check
│   ├── validation/           # Yup schemas for sign-in and posts
│   ├── overview.ts           # Pure helpers: stats, latest post per author, post counts
│   ├── posts.ts              # Pure helpers: pagination, search, truncate, ids, paragraphs, reading time
│   └── query-client.ts       # React Query defaults
├── providers/                # QueryClientProvider, toasts
├── types/                    # Post and User types
└── proxy.ts                  # Redirects signed-out users to /login and signed-in users away from it
```

## Main decisions

**API layer.** There is one Axios instance (`lib/api/client.ts`) with the base URL set once. Every endpoint is a small typed function in `lib/api/posts.ts` or `lib/api/users.ts`. Components never call Axios directly. They use the hooks in `hooks/`, which wrap `useQuery`/`useMutation` and keep all the cache logic in one place.

**Making JSONPlaceholder feel real.** The API accepts writes but never saves them, so a few choices follow from that:

- *Created posts* are added to the React Query cache in `onSuccess`, so they appear at the top of the list, as the brief asked.
- *Duplicate ids*: the API returns `id: 101` for every new post, so the app gives each one the next free id instead (101, 102, …). Otherwise two new posts would share a React key and edits would hit the wrong row.
- *Editing a created post*: `PUT /posts/101` returns 404 because the post doesn't exist on the server. Posts with an id above 100 are therefore edited in the cache only, and seeded posts still send a real `PUT`.
- *No refetching*: queries use `staleTime: Infinity` and don't refetch on window focus. A background refetch would bring back the original 100 posts and silently undo your changes.
- *Retries*: queries retry once for network or 5xx errors, but never for 4xx errors, because a 404 won't fix itself.

**Authors.** Author names come from `GET /users`, fetched once and cached like the posts. If that request fails, the posts still show, labelled "User 3" and so on. The post form never asks for a user: JSONPlaceholder needs a `userId`, so a new post is sent with a random user from 1–10, while the app stores the signed-in user's name on the post as a cache-only `authorName` field. That name is what the table, overview and post page show, and editing keeps the post's existing author.

**Optimistic edit and delete.** `onMutate` updates the cache right away and saves a snapshot. `onError` restores the snapshot and a toast explains what happened. Creating a post isn't optimistic, because the post needs an id from the server first and the brief asks for it to show after a successful request.

**Forms.** Create and edit share one `PostForm` component. Formik owns the form state and Yup holds the rules (`lib/validation/post.ts`). The form asks for a title and body, and shows the author as a read-only field. Errors appear once a field is touched or the form is submitted. `noValidate` turns off the browser's own popups so the Yup messages are what users see. If the request fails, the form stays open and shows the error.

**Accessibility.**
- The modal uses `role="dialog"` with `aria-modal`, is labelled by its title, keeps Tab focus inside, closes on Escape, and returns focus to the button that opened it. The mobile menu uses the same focus-trap hook.
- Every field has a `<label>`. Errors are linked with `aria-describedby` and `aria-invalid`. The read-only author field is a real `readonly` input, so screen readers announce it as such.
- The table is a real `<table>` with a caption and `scope="col"` headers.
- Clickable rows and cards use one link each: the title (or **Read more**) link is stretched over the whole row or card, so it is clickable with a pointer cursor while keyboard and screen-reader users get a single, clearly named link. Arrows are decorative.
- There is one global `:focus-visible` ring, a skip link, `aria-current` on the active nav item, and live regions for toasts and loading states.
- Inputs use 16px text on phones so iOS Safari doesn't zoom in when a field is focused.
- Animations turn off when `prefers-reduced-motion` is set.

**Mock authentication.** There is no user store: any name, email and password that pass the sign-in schema work. `POST /api/auth/login` validates them on the server with the same Yup schema and sets an `httpOnly` cookie holding the name and email (base64url JSON). `proxy.ts` (Next 16's replacement for middleware) sends signed-out visitors to `/login?from=…`, and after sign-in they go back to that page, or to `/overview` by default. The `from` value is checked so it can't redirect to another site.

**Toasts** appear in the top-right corner (centred at the top on phones) and are used for success messages and for errors that aren't tied to a form field, such as a failed sign-in.

**Dark mode** uses a `.dark` class on `<html>`. A small inline script in `<head>` sets it before the first paint, and `useSyncExternalStore` keeps the toggle in sync without hydration warnings.

## Assumptions

- **The login gates the dashboard.** The brief asks that the deployed URL "works without signing in". I read that as "no Vercel or hosting login wall". The app's own sign-in page accepts any name, email and password, so reviewers can get in straight away.
- **"Shows at the top of the table"** means the first row of page 1. After creating a post, the table jumps to page 1, clears any search and briefly highlights the new row.
- **The search** matches titles only, ignores case and runs in the browser.
- **Body preview:** about 70 characters, cut at a word boundary, and only on wide screens. Open the post to read the full text.
- **"Latest posts"** on the overview means the highest ids, one per author, so the list isn't all one person.
- **Posts you create, edit or delete** last until you refresh the page, because JSONPlaceholder doesn't save them.

## What I'd improve with more time

- **Real authentication:** signed or encrypted session tokens (e.g. JWT with `jose`), a user database with hashed passwords, and role-based permissions.
- **Keep local changes** in `localStorage` (or use React Query's persister) so they survive a refresh.
- **Server-side pagination** with `?_page=&_limit=` for large datasets, plus sorting by column and filtering by author.
- **End-to-end tests** with Playwright covering the responsive layouts and keyboard flows, and automated accessibility checks with axe.
- **An undo button** in the toast after deleting, instead of a confirmation dialog.
- **Error monitoring** (e.g. Sentry) and a request id on API errors.
