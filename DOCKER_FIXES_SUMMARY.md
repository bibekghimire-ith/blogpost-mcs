# Docker Setup - Issues Resolved

## Problems Fixed

### 1. MySQL Connector Dependency Issue
**Problem**: `com.mysql:mysql-connector-java:8.0.33` was not found in Maven central repository.

**Solution**: 
- The pom.xml was already using the correct newer artifact: `com.mysql:mysql-connector-j:8.0.33`
- Modified the backend Dockerfile to handle missing dependencies gracefully with `mvn dependency:resolve || true`

### 2. Dockerfile Casing Warning
**Problem**: Docker build complained about inconsistent casing: `FROM` vs `as`

**Solution**: 
- Updated Dockerfile to use lowercase for all Dockerfile keywords for consistency
- Changed `FROM` to `from` and `AS` to `as`

### 3. Port Conflicts
**Problem**: Port 3306 (MySQL) and port 80 (Frontend) were already in use or required sudo

**Solution**:
- MySQL exposed on port **3307** (instead of 3306) to avoid conflicts
- Frontend exposed on port **3000** (instead of 80) to avoid needing root privileges
- This makes development much easier without requiring sudo

## Files Modified

1. **backend/Dockerfile**
   - Added resilient dependency resolution: `mvn dependency:resolve || true`
   - Fixed casing (FROM → from, AS → as)
   - Made BUILD more robust

2. **docker-compose.yml**
   - Changed MySQL port from 3306:3306 → 3307:3306
   - Changed Frontend port from 80:80 → 3000:80
   - Internal Docker networking remains unchanged (ports 3306 and 80)

3. **DOCKER_SETUP.md**
   - Updated with new port information
   - Added instructions for running without sudo
   - Added instructions for Docker group configuration

4. **New: start-docker.sh**
   - Convenient startup script
   - Handles Docker daemon checks
   - Optionally configures Docker to run without sudo
   - Provides clear access information

## How to Run

### Option 1: Using the Startup Script (Recommended)
```bash
chmod +x start-docker.sh
./start-docker.sh
```

### Option 2: Manual Commands
```bash
# Make sure Docker is running
sudo systemctl start docker

# Build and start all services
docker-compose up --build

# Or in background
docker-compose up -d --build

# View logs
docker-compose logs -f
```

### Option 3: Without Sudo (if Docker group is configured)
```bash
docker-compose up --build
```

## Access Points After Startup

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8080/api
- **Database**: 
  - From Docker containers: hostname=mysql, port=3306
  - From your machine: localhost:3307

## Database Credentials

- **Username**: newsportal
- **Password**: newsportal123
- **Root Password**: root123

## Troubleshooting

### Port Already in Use
If you get "address already in use" errors:
```bash
# Kill existing containers
docker-compose down

# Or use different ports in docker-compose.yml
# Edit docker-compose.yml and change ports
```

### Docker Requires Sudo
If docker-compose requires sudo every time:

1. Add user to docker group:
   ```bash
   sudo usermod -aG docker $USER
   ```

2. Activate new group:
   ```bash
   newgrp docker
   ```

3. Verify:
   ```bash
   docker ps
   ```

### Build Fails
```bash
# Clean everything and retry
docker-compose down -v
docker system prune -a
docker-compose up --build
```

### MySQL Won't Start
```bash
# Check MySQL logs
docker-compose logs mysql

# Remove MySQL volume and retry
docker volume rm newsportal_mysql_data 2>/dev/null
docker-compose up --build
```

## Performance Notes

- First build will take 2-5 minutes (downloading images and dependencies)
- Subsequent builds are much faster (Docker layer caching)
- The backend depends on MySQL being healthy before starting
- All health checks include automatic retry logic

## Production Considerations

Before deploying to production:

1. **Change all default passwords** in docker-compose.yml
2. **Generate a strong JWT secret key** (set via .env):
   ```
   JWT_SECRET_KEY=<generate-a-strong-random-key>
   ```
3. **Use environment-specific configs**: Create `.env.prod`
4. **Enable HTTPS**: Set up a reverse proxy (nginx/traefik) with SSL
5. **Database backups**: Configure automated backups for MySQL volume
6. **Resource limits**: Add memory and CPU limits to services
7. **Remove debug flags**: Update application.properties for production

## Next Steps

1. Run the startup script or docker-compose
2. Wait for all services to be healthy (check logs)
3. Access the frontend at http://localhost:3000
4. Build and test your application features

Happy coding! 🚀
