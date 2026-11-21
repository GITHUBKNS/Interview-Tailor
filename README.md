# Interview Tailor

An AI-assisted interview practice app that uses résumé and job context to guide preparation. The React interface includes a fit snapshot, a story bank, and a chat workspace. The Express server extracts text from PDF and DOCX uploads and retrieves content from URLs.

## Run locally

Use Node.js 22. Run these commands from the repository root.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Set `GEMINI_API_KEY` in `.env.local` before starting the app, then open [localhost:3000](http://localhost:3000). Use sample documents for testing. Vite embeds the Gemini key in the client bundle, so keep this configuration local.

Use `npm run lint` for the TypeScript check and `npm run build` for the frontend bundle. The Express process handles document and URL endpoints.

[Open in AI Studio](https://ai.studio/apps/235fa8be-339e-4224-b881-28d4d032222b)
