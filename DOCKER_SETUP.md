# Docker Setup for News Portal

## Overview
This project is fully dockerized with Docker Compose. All services (MySQL, Spring Boot Backend, and React Frontend) can be started with a single command.

## Services
- **MySQL Database**: Runs on port 3307 (exposed to host; Docker-internal port 3306)
- **Spring Boot Backend**: Runs on port 8080, accessed via http://localhost:8080/api
- **React Frontend**: Runs on port 3000 (via Nginx), accessed via http://localhost:3000

## Prerequisites
- Docker (20.10+)
- Docker Compose (1.29+)
- Sudo access (or Docker group configured for your user)

## Quick Start

### 1. Clone/Navigate to Project
```bash
cd /path/to/NewsPortal
```

### 2. Build and Run All Services
```bash
sudo docker-compose up --build
```

**Note**: If you get a sudo password prompt and want to avoid repeated prompts:
```bash
sudo -v && docker-compose up --build
```

Or, configure Docker to run without sudo:
```bash
sudo usermod -aG docker $USER
newgrp docker
docker-compose up --build  # No sudo needed after this
```

### 3. Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8080/api
- **Database**: localhost:3307 (from host machine)
  - Default credentials: user=newsportal, password=newsportal123

## Configuration

### Environment Variables
Copy `.env.example` to `.env` and modify as needed:
```bash
cp .env.example .env
```

Key variables you might want to customize:
- `JWT_SECRET_KEY`: Change this in production
- `MYSQL_ROOT_PASSWORD`: MySQL root password
- `REACT_APP_API_URL`: Backend API URL for frontend

### Database
The MySQL database is automatically initialized with:
- Database: `news_portal_db`
- User: `newsportal`
- Password: `newsportal123`

## Common Commands

### Start all services in background
```bash
sudo docker-compose up -d
```

### Stop all services
```bash
sudo docker-compose down
```

### Stop and remove all data (including database)
```bash
sudo docker-compose down -v
```

### View logs
```bash
# All services
sudo docker-compose logs -f

# Specific service
sudo docker-compose logs -f backend
sudo docker-compose logs -f mysql
sudo docker-compose logs -f frontend
```

### Restart a service
```bash
sudo docker-compose restart backend
```

### Rebuild and restart specific service
```bash
sudo docker-compose up --build -d backend
```

### Clean up stopped containers and unused images
```bash
sudo docker system prune -a
```

## Troubleshooting

### Backend can't connect to MySQL
- Ensure MySQL is healthy: `docker-compose logs mysql`
- Check MySQL container is running: `docker-compose ps`
- The backend has a 40-second startup grace period for the database

### Frontend shows blank page
- Check frontend logs: `docker-compose logs frontend`
- Clear browser cache and hard refresh (Ctrl+Shift+R)
- Ensure backend is running: Check `docker-compose logs backend`

### Port already in use
If ports 80, 8080, or 3306 are already in use, modify `docker-compose.yml`:
```yaml
ports:
  - "8081:8080"  # Frontend to 8081 (change to 80:80 for default)
  - "3307:3306"  # MySQL to 3307
```

### Database not initializing
- Remove the MySQL volume: `docker volume rm newsportal_mysql_data`
- Rebuild and restart: `docker-compose up --build`

## Production Considerations

Before deploying to production:

1. **Change default passwords** in `docker-compose.yml`:
   - MySQL root password
   - MySQL user password

2. **Update JWT secret key** (set via `.env`):
   ```
   JWT_SECRET_KEY=<generate-a-strong-random-key>
   ```

3. **Update CORS origins** in backend environment variables

4. **Disable debug logging**: Change `SPRING_PROFILES_ACTIVE`

5. **Use environment-specific configs**: Create `.env.prod`

6. **Enable HTTPS**: Use a reverse proxy (nginx/traefik) with SSL certificates

7. **Database backups**: Set up regular backup strategy for MySQL volume

8. **Resource limits**: Add memory and CPU limits to services

## Docker Images

### Backend Image
- **Base**: eclipse-temurin:17-jre-alpine (lightweight Java runtime)
- **Size**: ~400-500MB
- **Build time**: 2-3 minutes

### Frontend Image
- **Base**: nginx:alpine (lightweight web server)
- **Size**: ~50-100MB
- **Build time**: 2-3 minutes

## Networking

Services communicate via internal Docker network `news-portal-network`:
- Frontend (nginx) proxies API requests to backend
- Backend connects to MySQL via hostname `mysql`
- All services have health checks

## Volume Management

Two volumes are created:
- `mysql_data`: Persists MySQL database
- `uploads_data`: Persists uploaded files (from backend)

These are preserved when running `docker-compose down` but removed with `docker-compose down -v`.

## Development Mode

For development with hot-reload:

### Backend development
Comment out the backend service in docker-compose and run locally:
```bash
cd backend
./mvnw spring-boot:run
```

### Frontend development
Run the MySQL and backend via Docker, then run frontend locally:
```bash
cd frontend
npm install
npm start
```

Then update `.env` with:
```
REACT_APP_API_URL=http://localhost:8080/api
```
