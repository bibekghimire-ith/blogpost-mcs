# News Portal - Complete Setup Guide

This guide provides step-by-step instructions to set up and run the News Portal application on your local machine.

## Prerequisites Checklist

- [ ] Java 17 or higher installed (`java -version`)
- [ ] Maven 3.6+ installed (`mvn -version`)
- [ ] Node.js 16+ and npm installed (`node -v`, `npm -v`)
- [ ] MySQL 5.7+ or PostgreSQL 12+ installed
- [ ] Git installed
- [ ] Text editor or IDE (VS Code recommended)

## Step 1: Database Setup

### Option A: MySQL Setup

1. **Start MySQL Service**
   ```bash
   # Windows
   net start MySQL80
   
   # macOS
   brew services start mysql
   
   # Linux
   sudo systemctl start mysql
   ```

2. **Login to MySQL**
   ```bash
   mysql -u root -p
   ```

3. **Create Database**
   ```sql
   CREATE DATABASE news_portal_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   USE news_portal_db;
   ```

4. **Verify Database**
   ```sql
   SHOW DATABASES;
   EXIT;
   ```

### Option B: PostgreSQL Setup

1. **Start PostgreSQL Service**
   ```bash
   # Windows
   pg_ctl -D "C:\Program Files\PostgreSQL\data" start
   
   # macOS
   brew services start postgresql
   
   # Linux
   sudo systemctl start postgresql
   ```

2. **Create Database**
   ```bash
   createdb news_portal_db
   psql news_portal_db -c "SELECT 1"
   ```

## Step 2: Backend Configuration

1. **Navigate to Backend Directory**
   ```bash
   cd backend
   ```

2. **Configure Database Connection**
   Edit `src/main/resources/application.properties`:

   **For MySQL:**
   ```properties
   spring.datasource.url=jdbc:mysql://localhost:3306/news_portal_db?useSSL=false&serverTimezone=UTC
   spring.datasource.username=root
   spring.datasource.password=your_password
   spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver
   spring.jpa.database-platform=org.hibernate.dialect.MySQL8Dialect
   ```

   **For PostgreSQL:**
   ```properties
   spring.datasource.url=jdbc:postgresql://localhost:5432/news_portal_db
   spring.datasource.username=postgres
   spring.datasource.password=your_password
   spring.datasource.driver-class-name=org.postgresql.Driver
   spring.jpa.database-platform=org.hibernate.dialect.PostgreSQL10Dialect
   ```

3. **Configure JWT Secret (IMPORTANT)**
   ```properties
   # Generate a secure secret key (min 64 characters for HS512)
   # Use: https://www.allkeysgenerator.com/ or similar
   app.jwt.secret-key=your-very-secure-random-key-min-64-characters-long
   ```

4. **Configure Email (Optional)**
   ```properties
   app.email.enabled=true
   spring.mail.host=smtp.gmail.com
   spring.mail.port=587
   spring.mail.username=your-email@gmail.com
   spring.mail.password=your-app-password  # NOT your Gmail password!
   ```

   **Note**: For Gmail:
   - Enable 2-factor authentication
   - Generate App Password: https://myaccount.google.com/apppasswords
   - Use the 16-character app password

5. **Review Other Configurations**
   ```properties
   # Search type: basic or advanced
   app.search.type=basic
   
   # Pagination defaults
   app.pagination.default-page-size=10
   app.pagination.max-page-size=100
   
   # Trending posts
   app.trending.days=30
   app.trending.limit=3
   ```

## Step 3: Backend Build & Run

1. **Build Project**
   ```bash
   mvn clean install
   ```

   This will:
   - Download all dependencies
   - Compile Java code
   - Run tests
   - Package the application

2. **Run Backend**
   ```bash
   mvn spring-boot:run
   ```

   You should see:
   ```
   Started NewsPortalApplication in X.XXX seconds
   ```

3. **Test Backend**
   ```bash
   curl http://localhost:8080/api/posts
   ```

   Should return a JSON response (possibly empty initially)

## Step 4: Frontend Configuration

1. **Navigate to Frontend Directory**
   ```bash
   cd ../frontend
   ```

2. **Copy Environment File**
   ```bash
   cp .env.example .env
   ```

3. **Configure Environment** (Optional)
   Edit `.env`:
   ```
   REACT_APP_API_BASE_URL=http://localhost:8080/api
   REACT_APP_APP_NAME=News Portal
   ```

## Step 5: Frontend Installation

1. **Install Dependencies**
   ```bash
   npm install
   ```

   This will install:
   - React, React Router
   - Bootstrap, React Bootstrap
   - Axios for API calls
   - React Markdown

2. **Start Development Server**
   ```bash
   npm start
   ```

   Your browser should open to `http://localhost:3000`

## Step 6: Verify Installation

### Backend Checks
- [ ] Backend running on `http://localhost:8080/api`
- [ ] Database tables created automatically
- [ ] No errors in console

### Frontend Checks
- [ ] Frontend running on `http://localhost:3000`
- [ ] Navbar visible
- [ ] Can navigate to different pages
- [ ] Can register and login

### Integration Test
1. Go to `http://localhost:3000/register`
2. Create a test account
3. Login with the account
4. You should see your username in navbar

## Step 7: Create Initial Data (Optional)

1. **Login as Admin** (register first user becomes ADMIN with some modifications)
   
   Edit `User.java` after first registration:
   ```java
   // Temporarily change:
   user.setRole(UserRole.ADMIN);  // Instead of VIEWER
   ```

2. **Create Categories**
   - Go to `/admin` (if admin panel exists)
   - Or use API:
   ```bash
   curl -X POST http://localhost:8080/api/categories \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer YOUR_TOKEN" \
     -d '{"name":"Technology","description":"Tech news"}'
   ```

3. **Create Sample Posts**
   - Use the UI to create posts
   - Or use API directly

## Troubleshooting

### Database Connection Failed

**Error**: `Communications link failure`

**Solutions**:
- Verify database service is running
- Check credentials in `application.properties`
- Ensure database name is correct
- Try connecting with database client:
  ```bash
  # MySQL
  mysql -u root -p
  
  # PostgreSQL
  psql -U postgres
  ```

### Port Already in Use

**Error**: `Address already in use: bind`

**Solutions**:
- Backend (port 8080): `lsof -i :8080` then kill process
- Frontend (port 3000): `lsof -i :3000` then kill process

### Frontend Can't Connect to Backend

**Error**: `CORS policy` or connection timeout

**Solutions**:
- Verify backend is running: `curl http://localhost:8080/api/posts`
- Check `REACT_APP_API_BASE_URL` in `.env`
- Check backend CORS settings in `application.properties`
- Restart both frontend and backend

### Maven Build Fails

**Error**: `ERROR COMPILATION ERROR`

**Solutions**:
- Verify Java version: `java -version` (should be 17+)
- Clear cache: `mvn clean`
- Update Maven: `mvn -v`

### npm Dependencies Issue

**Error**: `npm ERR!`

**Solutions**:
- Clear cache: `npm cache clean --force`
- Delete node_modules: `rm -rf node_modules`
- Reinstall: `npm install`

## Common Commands

```bash
# Backend
cd backend
mvn clean install        # Build
mvn spring-boot:run     # Run
mvn test                # Run tests

# Frontend
cd frontend
npm install             # Install dependencies
npm start               # Development server
npm build               # Production build
npm test                # Run tests
npm eject               # Eject (don't use!)
```

## Development Workflow

1. **Start Backend**
   ```bash
   cd backend
   mvn spring-boot:run
   ```

2. **Start Frontend** (in new terminal)
   ```bash
   cd frontend
   npm start
   ```

3. **Make Changes**
   - Backend: Changes auto-reload
   - Frontend: Changes auto-reload (with Fast Refresh)

4. **Test Changes**
   - Backend: `mvn test`
   - Frontend: `npm test`

## Performance Tips

1. **Use Database Indexes**
   ```sql
   CREATE INDEX idx_post_status ON posts(status);
   CREATE INDEX idx_post_slug ON posts(slug);
   CREATE INDEX idx_user_email ON users(email);
   ```

2. **Enable Query Logging** (debug only)
   ```properties
   spring.jpa.show-sql=true
   spring.jpa.properties.hibernate.format_sql=true
   ```

3. **Disable Debug Logging** (production)
   ```properties
   logging.level.root=INFO
   logging.level.com.newsportal=INFO
   ```

## Next Steps

1. Create initial categories
2. Create sample posts
3. Test all features
4. Configure email notifications
5. Deploy to production (Heroku, AWS, etc.)

## Security Checklist

- [ ] Changed JWT secret key
- [ ] Configured CORS properly
- [ ] Set up HTTPS (production)
- [ ] Used app password for email
- [ ] Configured database backups
- [ ] Set up monitoring/logging
- [ ] Reviewed security rules

---

**Need Help?**
- Check logs in backend console
- Check browser console (F12)
- Review `application.properties`
- Check database connection

**Last Updated**: February 2024
