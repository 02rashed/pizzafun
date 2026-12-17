# PizzaFun Client (Next.js)

Next.js 16 App Router frontend for the PizzaFun marketplace. Better Auth
(server adapter, JWT plugin, Google + email/password) lives **only** in
this app (`src/lib/auth.js`, `src/lib/auth-client.js`,
`src/app/api/auth/[...all]/route.js`). All marketplace business APIs live
in the Express server (`../server`) and are reached with Better Auth JWTs
via `src/lib/api.js`.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
npm run lint
```

Copy `.env.example` to `.env` and fill in real values. See
`../PROJECT_CONTEXT.md` for the full architecture and deployment notes.
