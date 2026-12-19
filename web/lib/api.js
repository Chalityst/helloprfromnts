// Client for the Spring Boot API (api/). Browser-only: tokens live in localStorage.
//
// Base URL: NEXT_PUBLIC_API_URL (inlined at build time), default http://localhost:8080.
// The API allows CORS from any http://localhost:* origin.

export const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080").replace(/\/$/, "");

const KEY = "helloprfromnts.auth";

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// ---- session -------------------------------------------------------------

export function getSession() {
  if (typeof window === "undefined") return null;
  try {
    return JSON.parse(localStorage.getItem(KEY)) || null;
  } catch {
    return null;
  }
}

function saveSession(auth) {
  localStorage.setItem(KEY, JSON.stringify(auth));
  window.dispatchEvent(new Event("helloprfromnts-auth"));
}

export function logout() {
  localStorage.removeItem(KEY);
  window.dispatchEvent(new Event("helloprfromnts-auth"));
}

// ---- core request --------------------------------------------------------

async function parseError(res) {
  try {
    const body = await res.json();
    return body.message || body.error || res.statusText;
  } catch {
    return res.statusText || `HTTP ${res.status}`;
  }
}

let refreshing = null;

/** Exchanges the stored refresh token for new tokens; shared by concurrent callers. */
async function refreshTokens() {
  const session = getSession();
  if (!session?.refreshToken) return false;
  refreshing ??= fetch(`${API_URL}/api/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken: session.refreshToken }),
  })
    .then(async (res) => {
      if (!res.ok) return false;
      saveSession(await res.json());
      return true;
    })
    .catch(() => false)
    .finally(() => { refreshing = null; });
  return refreshing;
}

/**
 * fetch() against the API. `auth: true` sends the access token, refreshing it
 * once on a 401; if that fails the session is cleared and ApiError(401) thrown.
 */
async function request(path, { method = "GET", json, body, auth = false, retry = true } = {}) {
  const headers = {};
  if (json !== undefined) headers["Content-Type"] = "application/json";
  if (auth) {
    const token = getSession()?.accessToken;
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: json !== undefined ? JSON.stringify(json) : body,
    });
  } catch {
    throw new ApiError(0, "Can't reach the server. Is the API running?");
  }

  if (res.status === 401 && auth && retry) {
    if (await refreshTokens()) return request(path, { method, json, body, auth, retry: false });
    logout();
  }
  if (!res.ok) throw new ApiError(res.status, await parseError(res));
  if (res.status === 204) return null;
  const type = res.headers.get("content-type") || "";
  return type.includes("application/json") ? res.json() : null;
}

// ---- auth ----------------------------------------------------------------

// Accounts are username-only and created by an admin; there's no public sign-up.

export async function login(username, password) {
  const auth = await request("/api/auth/login", { method: "POST", json: { username, password } });
  saveSession(auth);
  return auth.user;
}

/** {id, username, displayName, role: "ADMIN"|"PHOTOGRAPHER", mustChangePassword} */
export const me = () => request("/api/auth/me", { auth: true });

/** Your own password. Signs out your other sessions; this one gets fresh tokens. */
export async function changePassword(currentPassword, newPassword) {
  const auth = await request("/api/auth/password", { method: "POST", json: { currentPassword, newPassword }, auth: true });
  saveSession(auth);
  return auth.user;
}

export const MIN_PASSWORD = 8;
export const isAdmin = (user) => user?.role === "ADMIN";

// ---- accounts (admins only) ----------------------------------------------

/** [{id, username, displayName, role, disabled, mustChangePassword, createdAt, lastLoginAt}] */
export const listAccounts = () => request("/api/admin/users", { auth: true });
/** Resolves to {account, password}: the generated password, shown once. */
export const createAccount = ({ username, displayName, role }) =>
  request("/api/admin/users", { method: "POST", json: { username, displayName, role }, auth: true });
/** Resolves to {account, password}; the account is signed out everywhere. */
export const resetAccountPassword = (id) => request(`/api/admin/users/${id}/reset-password`, { method: "POST", auth: true });
/** {displayName?, role?, disabled?} → the updated account. */
export const updateAccount = (id, change) => request(`/api/admin/users/${id}`, { method: "PATCH", json: change, auth: true });

// ---- albums & photos (public reads) --------------------------------------

export const listAlbums = () => request("/api/albums");
export const getAlbum = (id) => request(`/api/albums/${id}`);
export const listPhotos = (albumId) => request(`/api/albums/${albumId}/photos`);
export const randomPhotos = (limit = 12) => request(`/api/photos/random?limit=${limit}`);

// ---- albums & photos (signed in) -----------------------------------------

export const createAlbum = (album) => request("/api/albums", { method: "POST", json: album, auth: true });
export const updateAlbum = (id, album) => request(`/api/albums/${id}`, { method: "PUT", json: album, auth: true });
export const deleteAlbum = (id) => request(`/api/albums/${id}`, { method: "DELETE", auth: true });
export const deletePhoto = (albumId, photoId) =>
  request(`/api/albums/${albumId}/photos/${photoId}`, { method: "DELETE", auth: true });

export const UPLOAD_TYPES = ["image/jpeg", "image/png", "image/webp"];
/** Matches the API's app.storage.max-upload-bytes (30 MB); checked here so an oversized file fails before upload. */
export const MAX_UPLOAD_BYTES = 30 * 1024 * 1024;

async function imageSize(file) {
  try {
    const bitmap = await createImageBitmap(file);
    const size = { width: bitmap.width, height: bitmap.height };
    bitmap.close();
    return size;
  } catch {
    return { width: 1, height: 1 }; // the API only needs positive numbers; the face service reads the real file
  }
}

/** presign → PUT to storage → confirm. Resolves to the confirmed photo (status UPLOADED). */
export async function uploadPhoto(albumId, file) {
  if (!UPLOAD_TYPES.includes(file.type)) throw new ApiError(415, `${file.name}: only JPEG, PNG or WebP`);
  if (file.size > MAX_UPLOAD_BYTES) throw new ApiError(413, `${file.name}: larger than 30 MB`);
  const { width, height } = await imageSize(file);
  const presigned = await request(`/api/albums/${albumId}/photos/presign`, {
    method: "POST",
    auth: true,
    json: { fileName: file.name, contentType: file.type, width, height, byteSize: file.size },
  });
  let put;
  try {
    put = await fetch(presigned.uploadUrl, { method: "PUT", headers: { "Content-Type": file.type }, body: file });
  } catch {
    throw new ApiError(0, `${file.name}: upload failed (network)`);
  }
  if (!put.ok) throw new ApiError(put.status, `${file.name}: upload failed (${put.status})`);
  return request(`/api/albums/${albumId}/photos/${presigned.photoId}/confirm`, { method: "POST", auth: true });
}

// ---- team (signed in) ----------------------------------------------------

/** Every photographer: {id, username, displayName, joinedAt, ownedAlbums, memberAlbums, photos, isMe}. */
export const listPhotographers = () => request("/api/users", { auth: true });
/** Owner only. Resolves to the updated album. */
export const addMember = (albumId, userId) =>
  request(`/api/albums/${albumId}/members`, { method: "POST", json: { userId }, auth: true });
/** Owner, or the member themself (leave). Resolves to the updated album. */
export const removeMember = (albumId, userId) =>
  request(`/api/albums/${albumId}/members/${userId}`, { method: "DELETE", auth: true });

/** What the signed-in user may do with an album (the API enforces the same rules). */
export function albumRole(album, user) {
  if (!album || !user) return "viewer";
  if (album.owner?.id === user.id) return "owner";
  if (album.members?.some((m) => m.id === user.id)) return "member";
  return "viewer";
}

// ---- stats ---------------------------------------------------------------

export const statsOverview = () => request("/api/stats/overview", { auth: true });
export const albumStats = (albumId) => request(`/api/albums/${albumId}/stats`);

/** Fire-and-forget visitor counters; a failure must never disturb the page. */
const ping = (path) => request(path, { method: "POST" }).catch(() => {});
export const recordAlbumView = (albumId) => ping(`/api/albums/${albumId}/views`);
export const recordDownload = (photoId) => ping(`/api/photos/${photoId}/downloads`);

/** "+12%" / "-3%" / "new" for a last-7-days vs previous-7-days pair. */
export function percentChange(current, previous) {
  if (!previous) return current ? "new" : "0%";
  const pct = ((current - previous) / previous) * 100;
  return `${pct >= 0 ? "+" : ""}${pct.toFixed(Math.abs(pct) < 10 ? 1 : 0)}%`;
}

// ---- audit log (signed in) -----------------------------------------------

/** One page of the signed-in user's audit log, newest first: { events, nextBefore }. */
export function auditLog({ before, albumId, limit = 50 } = {}) {
  const q = new URLSearchParams({ limit: String(limit) });
  if (before) q.set("before", String(before));
  if (albumId) q.set("albumId", albumId);
  return request(`/api/audit?${q}`, { auth: true });
}

// ---- face search (public) ------------------------------------------------

/** 1–3 selfies of the same person → { results: [{photoId, albumId, photoUrl, confidence}], queryWarnings } */
export function searchByFace(files) {
  const form = new FormData();
  for (const f of files) form.append("selfies", f);
  return request("/api/search/face", { method: "POST", body: form });
}

// ---- display helpers -----------------------------------------------------

export const formatDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";

/** A short display name for a photo, e.g. "IMG-3F2A91". */
export const photoName = (photo) => "IMG-" + photo.id.replace(/-/g, "").slice(0, 6).toUpperCase();

export const QUALITY_LABELS = { blurry: "Blurry", extreme_angle: "Side angle", mask_suspected: "Mask?" };

/** Downloads a (cross-origin) image by fetching it and saving the blob. */
export async function downloadPhoto(photo) {
  const res = await fetch(photo.url);
  if (!res.ok) throw new ApiError(res.status, "Download failed");
  const blob = await res.blob();
  const ext = (photo.url.split("?")[0].split(".").pop() || "jpg").toLowerCase();
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${photoName(photo)}.${ext}`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
