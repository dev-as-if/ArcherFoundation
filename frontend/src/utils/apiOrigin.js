/**
 * Base URL for static assets served by backend (uploads).
 * Uses VITE_API_URL (e.g. http://localhost:5000/api) and strips trailing /api.
 */
export function getApiOrigin() {
  const apiUrl = import.meta.env.VITE_API_URL?.replace(/\/$/, "") || "http://localhost:5000/api";
  const origin = apiUrl.replace(/\/api$/i, "");
  return origin || "http://localhost:5000";
}
