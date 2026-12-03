# Contact Management System

A full-stack contact management application built with Java (Spring Boot) and React.

## Tech Stack

- **Backend:** Java, Spring Boot, Maven
- **Frontend:** React, Vite

## Project Structure

```
.
├── backend/     # Spring Boot REST API
├── frontend/    # React (Vite) application
└── README.md
```

## Prerequisites

- JDK 21 or higher
- Maven 3.8+
- Node.js 18+ and npm

## Getting Started

### Configuration

The backend reads its settings from environment variables. They have no default values, so set all of them before starting the backend.

| Variable | Description | Example |
|---|---|---|
| `SPRING_DATASOURCE_URL` | JDBC URL of your database | `jdbc:postgresql://localhost:5432/contact_management` |
| `SPRING_DATASOURCE_USERNAME` | Database username | `postgres` |
| `SPRING_DATASOURCE_PASSWORD` | Database password | `your_db_password` |
| `JWT_SECRET` | Base64-encoded secret key used to sign login tokens | Base64 of at least 32 random bytes (see below) |

**1. Create the database** (use the database name from your `SPRING_DATASOURCE_URL`):

```sql
CREATE DATABASE contact_management;
```

**2. Set the environment variables.**

Windows (PowerShell):

```powershell
$env:SPRING_DATASOURCE_URL="jdbc:postgresql://localhost:5432/contact_management"
$env:SPRING_DATASOURCE_USERNAME="postgres"
$env:SPRING_DATASOURCE_PASSWORD="your_db_password"
$bytes = New-Object byte[] 32
[System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
$env:JWT_SECRET = [Convert]::ToBase64String($bytes)
```

macOS / Linux:

```bash
export SPRING_DATASOURCE_URL="jdbc:postgresql://localhost:5432/contact_management"
export SPRING_DATASOURCE_USERNAME="postgres"
export SPRING_DATASOURCE_PASSWORD="your_db_password"
export JWT_SECRET="$(head -c 32 /dev/urandom | base64)"
# Alternative if OpenSSL is installed: export JWT_SECRET="$(openssl rand -base64 32)"
```

**JWT secret requirements:** `JWT_SECRET` must be a standard Base64-encoded value generated from at least 32 random bytes (256 bits). The backend Base64-decodes it, so a plain text phrase will not work, and a shorter key is rejected at startup. The commands above generate a valid value.

Each run of those commands creates a new key, and a new key signs out everyone who is logged in. To keep sessions across restarts, generate the key once and reuse the same value. Keep it private, never commit it to Git, and use a different secret in production.

Set the variables in the same terminal window where you run the backend.

### Backend

```bash
cd backend
mvn spring-boot:run
```

The API runs on `http://localhost:8080` by default.

Database settings are in `backend/src/main/resources/application.properties`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The app runs on `http://localhost:5173` by default.

## Running Tests

```bash
cd backend
mvn test
```

## Author

Muhammad Haris