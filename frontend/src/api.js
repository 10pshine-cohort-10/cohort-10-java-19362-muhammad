const API_BASE_URL = "http://localhost:8080";

// localStorage block ho to token yahan memory mein rahega
let memoryToken = null;

export function getToken() {
  try {
    return localStorage.getItem("token") ?? memoryToken;
  } catch {
    return memoryToken;
  }
}

export function setToken(token) {
  memoryToken = token;
  try {
    localStorage.setItem("token", token);
  } catch {
    // Storage unavailable: token sirf memory mein rahega
  }
}

export function clearToken() {
  memoryToken = null;
  try {
    localStorage.removeItem("token");
  } catch {
    // Storage unavailable: memory pehle hi clear ho chuki hai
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

  // Protected API par expired/invalid token aaye to local session clear karo.
  if (response.status === 401) {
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