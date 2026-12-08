# BAYMAX AI

A Persian-first personal AI assistant with a full-screen animated 3D companion, text chat, browser speech input, and spoken replies.

## Features
- Responsive interface for desktop and mobile
- Animated 3D companion rendered with the bundled Three.js build
- Persian chat UI and conversation history stored in the browser
- Speech input through the browser Web Speech API where supported
- Spoken answers through SpeechSynthesis where a Persian voice is installed
- Server-side Gemini API integration; the provider key is never sent to the browser

## Run locally
This project uses Vercel Functions. Install the Vercel CLI and run:

```bash
vercel dev
```

Set the environment variable `GEMINI_API_KEY` in the Vercel project settings or local Vercel environment. Optionally set `GEMINI_MODEL` (defaults to `gemini-2.5-flash`).

## Deploy
Import `sointrn-ops/BAYMAX-AI` into Vercel. The root directory is the repository root; no build command is required. Add `GEMINI_API_KEY` under Project Settings → Environment Variables, then redeploy.

**Important:** GitHub Pages can host the static interface, but it cannot run `/api/chat`. Use Vercel (or another serverless host configured for the API route) for working AI conversations. Do not put provider keys in `index.html`, `app.js`, or any public file.

## Voice notes
Voice input depends on browser support and microphone permission. Voice output depends on the operating system/browser having a Persian speech voice available. Chrome and Edge generally provide the broadest Web Speech API support, but exact voice availability varies by device.
