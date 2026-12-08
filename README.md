# BAYMAX AI

A Persian-first personal AI assistant with a full-screen animated 3D companion, text chat, browser speech input, and spoken replies.

## Features
- Responsive interface for desktop and mobile
- Animated 3D companion rendered with the bundled Three.js build
- Persian chat UI and conversation history stored in the browser
- Speech input through the browser Web Speech API where supported
- Spoken answers through SpeechSynthesis where a Persian voice is installed
- Server-side Vercel AI Gateway integration; credentials stay on the server
- Default model: `poolside/laguna-s-2.1-free` (listed as a free model in the Vercel AI Gateway catalog)

## Run locally
This project uses Vercel Functions. Install the Vercel CLI and run:

```bash
vercel dev
```

For deployed Vercel environments, the API uses the deployment's `VERCEL_OIDC_TOKEN` when available. You can optionally configure `AI_GATEWAY_API_KEY` and `AI_GATEWAY_MODEL` in Vercel Project Settings → Environment Variables. The default model is `poolside/laguna-s-2.1-free`.

## Deploy
Import `sointrn-ops/BAYMAX-AI` into Vercel. The root directory is the repository root; no build command is required. Ensure Vercel AI Gateway is available for the project, then redeploy.

**Important:** GitHub Pages can host the static interface, but it cannot run `/api/chat`. Use Vercel (or another serverless host configured for the API route) for working AI conversations. Never put gateway credentials in `index.html`, `app.js`, or any public file.

## Voice notes
Voice input depends on browser support and microphone permission. Voice output depends on the operating system/browser having a Persian speech voice available. Chrome and Edge generally provide the broadest Web Speech API support, but exact voice availability varies by device.
