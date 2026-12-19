This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

This project uses [Bun](https://bun.sh) as its package manager and runtime (lockfile: `bun.lock`).

```bash
bun install
bun run --bun dev     # dev server
bun run --bun build   # production build
```

`--bun` runs Next.js on Bun's runtime instead of Node, so Node.js doesn't need to be installed.
`dev` uses webpack (`next dev --webpack`): under Bun's runtime, Turbopack's HMR panics with
"Next.js package not found" and the page reloads in a loop. The production build still uses Turbopack.
Don't run `build` while the dev server is up: both write to `.next/`.

### Talking to the API

The app calls the Spring Boot API straight from the browser. Set its URL in `.env.local`
(see `.env.example`); the default is `http://localhost:8080`. The API allows CORS from any
`http://localhost:*` origin.

- `lib/api.js`: the API client. Tokens live in `localStorage`. A 401 triggers one
  `/api/auth/refresh`; if that fails, the session is cleared.
- `lib/hooks.js`: `useSession`, `useRequireUser` (dashboard guard → `/login`), `useLoad`, `useToast`, `useEscape`.
- Public: `/` (newest albums), `/albums`, `/albums/[id]` (gallery + face search), `/gallery` (random highlights).
- Signed in: `/login` (username + password; no sign-up), `/dashboard`, `/dashboard/albums` (create),
  `/dashboard/album/[id]` (upload by click, drop or paste; select and delete; edit or delete the album;
  manage its team; what shows depends on your role: owner, team or view only),
  `/dashboard/activity` (audit log), `/dashboard/team` (photographers), `/dashboard/accounts` (admins: create accounts, reset passwords, disable).
- Pages render on the first paint: `Stage` scales the fixed 1920px screens with CSS from `--page-w`, which an inline script in `app/layout.tsx` sets before anything is drawn. While data loads, screens show shimmer skeletons (`app/Skeleton.jsx`).
- The home page (`/`) is a responsive layout (max 1280px wide, 16px+ text, 1 column on phones) rather than a scaled canvas.
- Security headers (CSP, nosniff, Referrer-Policy, frame-ancestors) are set in `next.config.ts`;
  set `NEXT_PUBLIC_MEDIA_ORIGIN` when photos are served from S3 or a CDN, or images will be blocked.

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
