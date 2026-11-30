# CodeLens: AI Code Reviewer
Paste code, choose a language and focus, and get a streamed review.

## Run locally
1. `npm install`
2. Copy `.env.example` to `.env.local` and add a key from https://console.groq.com/keys
3. `npm run dev`, then open http://localhost:3000

## Deploy
Push to GitHub, import the repo in Vercel, add the `GROQ_API_KEY` environment variable, and deploy.

## How it works
- `app/page.js`: UI; reads the response stream chunk by chunk.
- `app/api/review/route.js`: server-only route; validates input, calls Groq, converts its event stream to plain text.
- `lib/limits.js`: validation rules used by both client and server.
