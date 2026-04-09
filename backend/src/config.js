/** Primary dev origin (Vite in this monorepo uses 127.0.0.1). */
export const FRONTEND_URL =
  process.env.FRONTEND_URL || "http://127.0.0.1:5173";

/** Both localhost and 127.0.0.1 are allowed in web dev (browser treats them as different origins). */
export const WEB_DEV_ORIGINS = new Set([
  FRONTEND_URL,
  "http://localhost:5173",
  "http://127.0.0.1:5173",
]);
