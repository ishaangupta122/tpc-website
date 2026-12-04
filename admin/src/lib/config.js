const DEFAULT_DEV_API = "http://localhost:3000";

if (!import.meta.env.VITE_BASE_API && import.meta.env.PROD) {
  console.warn("VITE_BASE_API is not set: API requests will target " + DEFAULT_DEV_API + ".");
}

export const API_BASE_URL = (import.meta.env.VITE_BASE_API || DEFAULT_DEV_API).replace(/\/+$/, "");
