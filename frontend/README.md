# Contactly React frontend

## Run
1. Open this folder in VS Code.
2. Run `npm install`
3. Run `npm run dev`
4. Open the Vite URL (usually http://localhost:5173).

## Backend endpoints used
- POST `http://localhost:8080/api/auth/register`
  - JSON: `firstname`, `lastname`, `email`, `password`
- POST `http://localhost:8080/api/auth/login`
  - JSON: `email`, `password`
  - Expected response: `{ "token": "...", "message": "...", "tokenType": "Bearer" }`
- GET `http://localhost:8080/api/auth/allcontacts`
  - Sends `Authorization: Bearer <token>`

## Token expiry/logout
- Reads the JWT `exp` claim in the browser and schedules logout at expiry.
- Rechecks expiry when the tab becomes visible again.
- Also logs out on a `401 Unauthorized` from the backend.
- This frontend check is for user experience only. Backend JWT validation remains the security boundary.

## Important backend setup
Your Spring Boot app must allow CORS requests from `http://localhost:5173`.
The allcontacts endpoint is assumed to be a GET endpoint. If your controller uses another HTTP method, update the method in `src/App.jsx`.

## Forgot password
The UI includes a Forgot password dialog. Actual password reset cannot work until a backend forgot-password/reset endpoint is provided.

## Contact response shape
The dashboard supports a JSON array, or arrays under `contacts`, `data`, or `content`. If your API returns a different shape, adjust `normalizeContacts()` in `src/App.jsx`.
