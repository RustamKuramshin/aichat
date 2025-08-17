# AICraft — Minimal AI Chat UI (React + Vite)

AICraft is a lightweight, production‑ready UI for AI chat and image generation. It supports streaming chat completions, model selection, temperature control, and image generation via an OpenAI‑compatible API. Built with React 19, TypeScript, and Vite for fast local development and easy deployment.

Note: The UI text is currently in Russian; the README is in English.

## Features

- Streaming chat completions with partial tokens
- Three modes:
  - Chat — regular assistant conversation
  - Agent — chat with a system prompt that encourages step‑by‑step actions
  - Images — text‑to‑image generation (1024×1024)
- Model picker (auto‑populated from your provider’s /models endpoint)
- Temperature control (0.0–1.0)
- Markdown and GitHub‑flavored Markdown (GFM) rendering
- Persistent model and temperature via localStorage
- Clean, responsive layout with sidebar and top bar

## Tech Stack

- React 19 + TypeScript
- Vite 7
- react-markdown + remark-gfm
- lucide-react icons
- OpenAI JavaScript SDK (optional) or fetch‑based client

## Architecture Overview

The app can call an OpenAI‑compatible API in two ways:

1) Fetch implementation (default)
- Uses fetch directly
- Streams Server‑Sent Events from /chat/completions
- Endpoints and key are configured by VITE_OPENAI_BASE_URL and VITE_OPENAI_API_KEY

2) SDK implementation
- Uses the official openai npm package in the browser (dangerouslyAllowBrowser)
- Enabled by setting VITE_API_IMPL=sdk
- Also uses VITE_OPENAI_API_KEY and optional VITE_OPENAI_BASE_URL

Switching implementation is centralized in src/lib/api.ts.

Key files:
- src/App.tsx — app state, modes, streaming logic wiring
- src/lib/api_fetch.ts — fetch‑based chat, image, and models clients
- src/lib/api_openai.ts — SDK‑based equivalents
- src/components/* — UI pieces (Sidebar, TopBar, ChatView, PromptBar)

## Requirements

- Node.js 18+ (recommended 20+)
- An API key for an OpenAI‑compatible provider

## Environment Variables

Create a .env file at the project root (or use your host’s environment settings):

- VITE_OPENAI_API_KEY — required. Your API key.
- VITE_OPENAI_BASE_URL — optional. Defaults to https://api.openai.com/v1. Set this if using a compatible provider (e.g., local proxy).
- VITE_API_IMPL — optional. Either "fetch" (default) or "sdk".

Example .env:

VITE_OPENAI_API_KEY=sk-...
VITE_OPENAI_BASE_URL=https://api.openai.com/v1
VITE_API_IMPL=fetch

Security note: This is a client‑side app; keys exposed in the browser are visible to users. For production, proxy requests via a backend you control.

## Getting Started

1) Install dependencies:

npm install

2) Run in development:

npm run dev

3) Build for production:

npm run build

4) Preview the production build locally:

npm run preview

Then open the printed local URL in your browser.

## Usage Tips

- Create a new chat with the + button in the sidebar.
- Choose a model from the dropdown (in the PromptBar or Sidebar settings). The app tries to fetch available models at startup; falls back to gpt-4o-mini.
- Adjust temperature with the dropdown (0.0 = deterministic, 1.0 = creative).
- In the prompt textarea:
  - Enter submits
  - Right Shift + Enter inserts a newline
- In Image mode, the assistant replies with a rendered image and the original prompt.

## Provider Compatibility

The fetch implementation expects OpenAI‑compatible endpoints:
- POST /chat/completions with stream=true for SSE token streaming
- POST /images/generations for image URLs
- GET /models for model listing

If your provider differs, adapt src/lib/api_fetch.ts accordingly.

## Deployment

- Any static hosting works (the app is a Vite SPA). Examples: Vercel, Netlify, GitHub Pages, Cloudflare Pages.
- Remember to define your VITE_* environment variables at build time in your host.
- For best security, front apps should call your own backend instead of directly exposing API keys.

## Troubleshooting

- Error: "VITE_OPENAI_API_KEY is not set"
  - Ensure your .env has VITE_OPENAI_API_KEY and that you restarted the dev server after changes.
- No models in the dropdown
  - Check your API key and base URL; inspect network calls to /models.
  - The app will still work with the default model gpt-4o-mini.
- Streaming does not start
  - Verify your provider supports SSE on /chat/completions with stream=true.
- Image generation fails
  - Ensure your provider supports /images/generations and returns data[0].url.

## License

This repository is marked "private" and contains no explicit license. If you plan to publish or redistribute, add a LICENSE file and update this section.
