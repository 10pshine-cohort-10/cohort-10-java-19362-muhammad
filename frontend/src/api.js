const API_BASE_URL = "http://localhost:8080";

// Token memory mein sirf tab kaam aata hai jab localStorage block ho
let memoryToken = null;
let storageBlocked = false;

export function getToken() {
  if (!storageBlocked) {
    try {
      const stored = localStorage.getItem("token");
      // Storage ka jawab (null bhi) hi sach hai: dusre tab ne logout kiya ho to null milega
      memoryToken = stored;
      return stored;
    } catch {
      storageBlocked = true;
    }
  }
  return memoryToken;
}

export function setToken(token) {
  memoryToken = token;
  if (storageBlocked) return;

  try {
    localStorage.setItem("token", token);
  } catch {
    // Storage nahi chal raha: ab token sirf memory mein rahega
    storageBlocked = true;
  }
}

export function clearToken() {
  memoryToken = null;

  // Hamesha removeItem try karo, warna purana token storage mein reh sakta hai.
  // Agar storage waqai block ho to catch error sambhal leta hai.
  try {
    localStorage.removeItem("token");
  } catch {
    storageBlocked = true;
  }
}

async function readResponse(response) {
  const text = await response.text();
  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export async function apiRequest(path, options = {}) {
  const token = getToken();
  const headers = {
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...(options.headers || {})
  };

  const isPublicApi =
    path === "/api/auth/login" ||
    path === "/api/auth/register";

  if (token && !isPublicApi) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers
  });

  const data = await readResponse(response);

  // Request ke dauran dusre tab ne naya token save kiya ho to purane request ka 401
  // naye session ko logout na kare.
  const currentToken = getToken();
  const sessionStillCurrent = currentToken === token || currentToken === null;

  // Session expiry sirf protected request par maani jayegi jisme token bheja gaya tha.
  // Login/register ka 401 (galat password) form ke error handler tak jaye, session na hatay.
  if (response.status === 401 && token && !isPublicApi && sessionStillCurrent) {
    clearToken();
    window.dispatchEvent(new Event("auth:unauthorized"));
  }

  if (!response.ok) {
    const message =
      typeof data === "string"
        ? data
        : data?.message || data?.error || `Request failed (${response.status})`;

    throw new Error(message);
  }

  return data;
}

export { API_BASE_URL };