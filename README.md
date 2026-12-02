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
| `JWT_SECRET` | Secret key used to sign login tokens | a random string of at least 32 characters |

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
$env:JWT_SECRET="replace-with-a-long-random-secret-at-least-32-chars"
```

macOS / Linux:

```bash
export SPRING_DATASOURCE_URL="jdbc:postgresql://localhost:5432/contact_management"
export SPRING_DATASOURCE_USERNAME="postgres"
export SPRING_DATASOURCE_PASSWORD="your_db_password"
export JWT_SECRET="replace-with-a-long-random-secret-at-least-32-chars"
```

**JWT secret requirements:** use a long, random value (at least 32 characters) and keep it private. Never commit it to Git, and use a different secret in production.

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