import { clearToken, getToken } from "./api";

export function getTokenExpiry(token) {
  try {
    const payloadPart = token.split(".")[1];
    if (!payloadPart) return null;

    // JWT payload Base64URL encoded hota hai.
    const base64 = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      "="
    );
    const payload = JSON.parse(atob(padded));

    return typeof payload.exp === "number" ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

export function isTokenExpired(token) {
  const expiry = getTokenExpiry(token);
  // Missing/invalid exp ko safe side par expired treat karte hain.
  return !expiry || Date.now() >= expiry;
}

export function logoutAndRedirect() {
  clearToken();
  if (window.location.hash !== "#/login") {
    window.location.hash = "/login";
  } else {
    window.dispatchEvent(new Event("auth:changed"));
  }
}

export function validateCurrentToken() {
  const token = getToken();

  if (!token || isTokenExpired(token)) {
    logoutAndRedirect();
    return false;
  }

  return true;
}
