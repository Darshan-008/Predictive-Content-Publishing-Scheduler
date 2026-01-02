# Content Spark Backend (MongoDB)

This is a simple Node + Express + TypeScript backend scaffold using MongoDB (Mongoose) for the Content Spark project.

Quick start:

1. Copy `.env.example` to `.env` and fill `MONGO_URI` and `JWT_SECRET`.
2. Install dependencies:

```bash
cd server
npm install
```

3. Run in dev:

```bash
npm run dev
```

API endpoints:
- `POST /api/auth/register` - body: `{ email, password, name? }`
- `POST /api/auth/login` - body: `{ email, password }`
- `GET/POST/PUT/DELETE /api/posts` - auth required (Bearer token)
- `GET/POST/DELETE /api/scheduled-posts` - auth required (Bearer token)

Next steps:
- Add additional fields/migrations to match your Supabase schema.
- Replace frontend calls to Supabase with the new API wrappers.
