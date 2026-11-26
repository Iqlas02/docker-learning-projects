# Docker Two-Tier Task Manager

A containerized Task Manager API built using **FastAPI, PostgreSQL, Docker, and Docker Compose**.

This project demonstrates how to build and run a two-tier application using separate Docker containers for the application backend and database.

## Project Overview

The application allows users to create, retrieve, and delete tasks through REST APIs.

The FastAPI backend handles incoming API requests and communicates with PostgreSQL to store and retrieve task data.

The project demonstrates practical Docker concepts including:

- Custom Docker image creation using a Dockerfile
- Running multiple containers using Docker Compose
- Container-to-container communication
- User-defined bridge networking
- Persistent storage using Docker named volumes
- Database health checks and service dependencies
- Running application containers as a non-root user

## Architecture

The application follows a two-tier architecture.

```mermaid
flowchart TD
    A["Client / Swagger UI"] -->|"HTTP :8000"| B["FastAPI Backend"]
    B -->|"Database connection"| C["PostgreSQL Database"]
    B --- D["Docker User-defined Bridge Network"]
    C --- D
    C --> E["Named Volume: postgres-data"]
```

### Tier 1: Application Layer

**FastAPI Backend**

- Handles REST API requests.
- Implements task creation, retrieval, and deletion.
- Communicates with PostgreSQL.
- Built using a custom Dockerfile.

### Tier 2: Database Layer

**PostgreSQL**

- Stores task records.
- Uses a named Docker volume for persistent storage.
- Accessible internally by the backend through the Docker network.

### Container Communication

Both services communicate through a user-defined bridge network.

The backend connects to PostgreSQL using the service hostname `database`, rather than a hardcoded container IP address.

The PostgreSQL port is not published to the host.

## Technology Stack

| Technology | Purpose |
|---|---|
| Python | Application programming language |
| FastAPI | Backend REST API framework |
| PostgreSQL | Relational database |
| Docker | Containerization |
| Dockerfile | Backend image creation |
| Docker Compose | Multi-container orchestration |
| Bridge Network | Container communication |
| Docker Volume | Persistent database storage |
| Swagger UI | API testing |

## Project Structure

```text
docker-two-tier-app/
│
├── app/
│   └── main.py
│
├── Dockerfile
├── .dockerignore
├── .gitignore
├── compose.yaml
└── requirements.txt
```

## Application Features

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Basic application availability check |
| GET | `/tasks` | Retrieve all tasks |
| POST | `/tasks` | Create a new task |
| DELETE | `/tasks/{task_id}` | Delete a task by ID |

## Running the Project

### Prerequisites

- Docker Engine
- Docker Compose

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd docker-two-tier-app
```

### 2. Build the application image

```bash
docker compose build
```

### 3. Start the application

```bash
docker compose up -d
```

### 4. Verify running services

```bash
docker compose ps
```

Both the backend and database containers should be running. The database health check should report healthy.

### 5. Access Swagger UI

Open the following URL in your browser:

```text
http://<YOUR_VM_IP>:8000/docs
```

If Docker is running directly on your local machine, you can use:

```text
http://localhost:8000/docs
```

## API Testing

Use Swagger UI to test the application.

### Create a task

**POST `/tasks`**

Example request:

```json
{
  "title": "Learn Docker Compose"
}
```

### Retrieve tasks

**GET `/tasks`**

Returns the stored tasks.

### Delete a task

**DELETE `/tasks/{task_id}`**

Provide the task ID to delete the corresponding record.

### Check application availability

**GET `/`**

Returns a basic response confirming that the FastAPI application is responding.

## Data Persistence

PostgreSQL uses a Docker named volume called `postgres-data`.

This ensures that database records are retained when containers are stopped, removed, and recreated.

To stop and remove the containers:

```bash
docker compose down
```

Start the application again:

```bash
docker compose up -d
```

Previously stored task records should still be available.

**Important:** The named volume is preserved because `docker compose down` is used without the `-v` option.

## Docker Networking

The project uses a user-defined bridge network.

- Both containers are attached to the same network.
- The backend connects to PostgreSQL using the hostname `database`.
- PostgreSQL is not directly exposed through a host port.
- The backend publishes port `8000` for API access.

## Docker Compose Responsibilities

Docker Compose manages:

- Backend and database services
- Backend image build configuration
- Environment variables
- Database health checks
- Service startup dependencies
- Bridge network creation
- Named volume creation and mounting

## Key Learnings

Through this project, we practised:

1. Building a custom Docker image.
2. Running a FastAPI application inside a container.
3. Integrating PostgreSQL with a containerized backend.
4. Connecting containers through a user-defined bridge network.
5. Managing multiple services using Docker Compose.
6. Persisting database data using named volumes.
7. Configuring health checks and service dependencies.
8. Testing REST APIs through Swagger UI.
9. Verifying application behaviour after container recreation.

## Future Improvements

Potential improvements for a production-oriented version include:

- Authentication and authorization
- Secure secrets management
- Database backup and recovery
- API validation and pagination
- Monitoring and logging
- CI/CD integration
- Cloud deployment

## Disclaimer

This is a Docker learning project intended to demonstrate containerization, networking, service orchestration, and persistent storage.

The credentials in the Compose configuration are for local development only and should not be reused in production.
