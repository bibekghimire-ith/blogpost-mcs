# News Portal - Quick Reference Guide

## 🚀 Getting Started in 5 Minutes

### Prerequisite Check
```bash
java -version    # Should be 17+
mvn -version     # Should be 3.6+
npm -version     # Should be 16+
```

### Database Setup (MySQL)
```sql
CREATE DATABASE news_portal_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE news_portal_db;
```

### Start Backend
```bash
cd backend
# Edit: src/main/resources/application.properties
# Set database credentials
mvn spring-boot:run
# Wait for: "Started NewsPortalApplication"
```

### Start Frontend
```bash
cd frontend
npm install
npm start
# Opens http://localhost:3000
```

## 📝 Key Files to Customize

### 1. Database Configuration
**File**: `backend/src/main/resources/application.properties`

```properties
# MySQL
spring.datasource.url=jdbc:mysql://localhost:3306/news_portal_db
spring.datasource.username=root
spring.datasource.password=

# JWT Secret (CHANGE THIS!)
app.jwt.secret-key=your-super-secret-key-minimum-64-characters-long

# Email (Optional)
spring.mail.username=your-email@gmail.com
spring.mail.password=your-app-password
```

### 2. Frontend Configuration
**File**: `frontend/.env`

```
REACT_APP_API_BASE_URL=http://localhost:8080/api
```

## 🔐 Default Credentials

After first user registration:
- **Username/Email**: Your choice
- **Password**: Your choice
- **Role**: VIEWER (first user, then make ADMIN manually)

## 📚 Important Directories

| Directory | Purpose |
|-----------|---------|
| `backend/src/main/java/com/newsportal/entity/` | Database models |
| `backend/src/main/java/com/newsportal/service/` | Business logic |
| `backend/src/main/java/com/newsportal/controller/` | API endpoints |
| `frontend/src/pages/` | Page components |
| `frontend/src/components/` | Reusable components |
| `frontend/src/services/` | API calls |

## 🌐 API Quick Reference

### Authentication
```bash
# Register
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"user","email":"user@example.com","password":"pass"}'

# Login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"pass"}'
```

### Posts
```bash
# Get all posts
curl http://localhost:8080/api/posts

# Get by slug
curl http://localhost:8080/api/posts/slug/post-title-here

# Search
curl "http://localhost:8080/api/posts/search?keyword=technology"

# Trending
curl http://localhost:8080/api/posts/trending
```

### Categories
```bash
# Get all
curl http://localhost:8080/api/categories

# Create (needs auth)
curl -X POST http://localhost:8080/api/categories \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Technology","description":"Tech news"}'
```

## 🧪 Testing

### Backend
```bash
cd backend
mvn test
```

### Frontend
```bash
cd frontend
npm test
```

## 🐛 Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| Database connection fails | Check MySQL running, verify credentials |
| Frontend can't reach backend | Check backend running on 8080, CORS settings |
| Port 8080 already in use | `lsof -i :8080` then kill process |
| Maven build fails | Ensure Java 17+, run `mvn clean` |
| npm install fails | Delete `node_modules`, run `npm install` again |

## 📊 Database Info

**Automatic Schema Creation**: YES
- Hibernate creates tables on startup
- No manual SQL needed
- Uses `spring.jpa.hibernate.ddl-auto=update`

## 🔄 Development Tips

1. **Backend changes auto-reload**: Yes (DevTools)
2. **Frontend changes auto-reload**: Yes (Fast Refresh)
3. **Access logs**: Check console output
4. **Database queries**: See Hibernate logs
5. **API errors**: Check browser console (F12)

## 🎯 First 5 Actions After Setup

1. Register a user
2. Create a category
3. Create a post
4. Like the post
5. Add a comment

## 📱 User Roles

- **VIEWER**: Default role, can read posts
- **WRITER**: Can create posts
- **EDITOR**: Can edit all posts
- **ADMIN**: Can manage users & categories
- **SUPERUSER**: Full access

## 🔒 Security Notes

- JWT tokens expire in 24 hours
- Passwords hashed with BCrypt
- CORS enabled for localhost:3000
- Change JWT secret for production

## 📈 Scaling Tips

1. Add Redis for caching
2. Use database replication
3. Implement load balancing
4. Add CDN for images
5. Use message queues for emails

## 🎨 Frontend Structure

- Dark theme by default
- Bootstrap 5 for styling
- React Router for navigation
- Axios for API calls
- Context API for auth state

## 🏗️ Backend Architecture

- Spring Boot with REST APIs
- JWT for authentication
- JPA for database operations
- Service layer for business logic
- Controller layer for HTTP requests

## 📞 Quick Help

- **README.md**: Full documentation
- **SETUP.md**: Detailed setup guide
- **PROJECT_SUMMARY.md**: Project overview
- **application.properties**: All config options

## 🚢 Deployment Checklist

- [ ] Change JWT secret
- [ ] Set production database
- [ ] Configure CORS for domain
- [ ] Setup email (optional)
- [ ] Enable HTTPS
- [ ] Set up backups
- [ ] Configure monitoring
- [ ] Review security settings

## 💡 Example Workflows

### Creating a Post
1. Login
2. Navigate to Create Post
3. Fill in title, content
4. Select category
5. Upload featured image
6. Click Publish
7. Share the link

### Enabling Email
1. Get Gmail app password
2. Update `application.properties`
3. Enable email flag
4. Restart backend
5. Verify email sends

---

**Quick Links**:
- Backend: http://localhost:8080/api
- Frontend: http://localhost:3000
- Docs: See README.md

**Last Updated**: February 2024
