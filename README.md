# Docker Learning Projects

A hands-on repository demonstrating practical Docker and containerization concepts through two application projects.

The goal is to understand how real-world applications are containerized, configured, secured, connected, monitored, and operated using Docker and Docker Compose.

## Repository Structure

```text
docker-learning-projects/
│
├── project-1-two-tier-task-manager/
│
└── project-2-data-processing-platform/
```

---

# Project 1: Two-Tier Task Manager

A containerized task management application built with FastAPI and PostgreSQL.

### Architecture

```text
User
  |
  v
FastAPI Backend
  |
  v
PostgreSQL Database
```

### Technologies

- Python
- FastAPI
- PostgreSQL
- Docker
- Docker Compose

### Docker concepts demonstrated

- Dockerfile creation
- Custom image builds
- Non-root container execution
- Docker Compose
- Service networking
- Persistent volumes
- Health checks
- Container-to-container communication
- Database persistence

### Run the project

```bash
cd project-1-two-tier-task-manager
docker compose up -d --build
docker compose ps
```

Access the API at:

`http://localhost:8000`

Stop the application:

```bash
docker compose down
```

See the project-specific README for additional details.

---

# Project 2: Data Processing Platform

A multi-container data processing application with a React dashboard, Node.js API, background worker, Redis queue, and PostgreSQL database.

The frontend allows users to submit jobs and monitor their processing status.

### Architecture

```text
                 User
                   |
                   v
             React Frontend
                (Nginx)
                   |
                   v
              Node.js API
               /       \
              v         v
         PostgreSQL    Redis
                         |
                         v
                   Background Worker
                         |
                         v
                    PostgreSQL
```

### Technologies

- React
- Vite
- Nginx
- Node.js
- Express
- Redis
- BullMQ
- PostgreSQL
- Docker
- Docker Compose

### Docker concepts demonstrated

**Containerization and image management**
- Separate Dockerfiles for frontend, API, and worker
- Multi-stage builds
- Optimized runtime images
- Image inspection and size analysis

**Application orchestration**
- Multi-service Docker Compose
- Service dependencies
- Health checks
- Restart policies
- Internal service communication

**Networking and storage**
- Separate frontend and backend networks
- Persistent database volumes
- Persistent Redis volumes

**Resource management**
- CPU limits
- Memory limits
- Container resource monitoring

**Security**
- Non-root execution
- Dropping Linux capabilities
- Read-only container filesystems where appropriate
- No-new-privileges security option
- Docker Compose file-backed secrets
- Keeping secrets and dependencies out of Git

**Logging and observability**
- Docker logging drivers
- Log rotation
- Container logs
- Docker stats and inspection
- Docker Scout image and vulnerability analysis

### Run the project

Before starting, create the local database password secret file. This file is intentionally excluded from Git.

```bash
cd project-2-data-processing-platform
mkdir -p secrets
chmod 700 secrets
read -rsp "Enter database password: " DB_PASSWORD
printf '%s' "$DB_PASSWORD" > secrets/db_password.txt
unset DB_PASSWORD
chmod 400 secrets/db_password.txt
```

Start the application:

```bash
docker compose up -d --build
```

Check service status:

```bash
docker compose ps
```

Access the dashboard at:

`http://localhost:8081`

View application logs:

```bash
docker compose logs --tail=50
```

Stop the application:

```bash
docker compose down
```

Persistent volumes are retained by default when using `docker compose down`. Avoid `-v` unless you intentionally want to remove the associated volumes and their stored data.

---

# Learning Outcomes

Through these projects, the following practical Docker skills were explored:

- Building and running custom Docker images
- Understanding Dockerfiles and image layers
- Multi-stage builds
- Alpine, Slim, and Distroless images
- Docker image tagging and publishing
- Docker Compose orchestration
- Bridge and other Docker network types
- Container DNS and service discovery
- Persistent volumes
- Health checks and restart policies
- CPU and memory resource limits
- Container logging and log rotation
- Docker Compose secrets
- Container security hardening
- Docker Scout and image vulnerability analysis
- Inspecting and troubleshooting running containers

## Repository Purpose

These projects are learning-focused implementations intended to demonstrate practical Docker knowledge and container operations.

They are not intended to represent production-ready deployments at large scale. Production environments would require additional considerations such as orchestration, centralized monitoring and logging, high availability, backup strategies, CI/CD, and infrastructure security.

## Future Learning

A planned follow-up project will focus on a practical container vulnerability remediation workflow:

1. Detect vulnerabilities.
2. Analyze CVEs and assess applicability.
3. Update vulnerable base images and application packages.
4. Rebuild container images.
5. Rescan and verify fixes.
6. Prepare the remediated images for deployment.
