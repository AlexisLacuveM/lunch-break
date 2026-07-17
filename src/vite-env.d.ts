/// <reference types="vite/client" />

interface ImportMetaEnv {
  // Client env vars go here if needed later (must use VITE_ prefix).
  // API keys (YOUTUBE_API_KEY, GEMINI_API_KEY) are server-side only — never add them here.
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
