# News Portal Web Application

A modern, scalable news portal web application built with **Spring Boot + Java** backend and **React + Bootstrap** frontend. Features comprehensive content management, role-based access control, and a responsive user interface.

## Project Overview

The News Portal is a full-featured content management system that allows authorized users to create, update, and manage news articles, while general users can browse, search, and read published content. The application emphasizes reliability, usability, and maintainability with a focus on scalability and enterprise-grade architecture.

## Key Features

### User Management
- ✅ User registration and authentication with JWT tokens
- ✅ Role-based access control (VIEWER, WRITER, EDITOR, ADMIN, SUPERUSER)
- ✅ User profiles with avatars and biographies
- ✅ Email verification and notifications

### Content Management
- ✅ Create, edit, and delete articles with markdown support
- ✅ Featured image uploads
- ✅ Post status workflow (DRAFT, PUBLISHED, ARCHIVED)
- ✅ Automatic slug generation

### Content Organization
- ✅ Hierarchical categories and subcategories
- ✅ Flexible tagging system
- ✅ Advanced filtering capabilities
- ✅ Search functionality (basic and advanced)

### User Interface
- ✅ Responsive design across all devices
- ✅ Homepage with trending and categorized posts
- ✅ Post detail pages with markdown rendering
- ✅ Pagination and loading states
- ✅ Dark theme with Bootstrap
- ✅ Comment system with nested replies

### Advanced Features
- ✅ Like/Unlike functionality
- ✅ Trending posts algorithm (based on views in last 30 days)
- ✅ Related posts recommendation
- ✅ Email notifications
- ✅ Configurable system settings

## Technology Stack

### Backend
- **Java 17+**
- **Spring Boot 3.1.5**
- **Spring Security with JWT**
- **Spring Data JPA**
- **MySQL/PostgreSQL**
- **Maven**

### Frontend
- **React 18.2.0**
- **React Router 6.14.0**
- **Bootstrap 5.3.0**
- **Axios**
- **React Markdown**

## Project Structure

```
NewsPortal/
├── backend/                          # Spring Boot Backend
│   ├── src/main/java/com/newsportal/
│   │   ├── entity/                  # JPA Entities
│   │   ├── repository/              # Data Repositories
│   │   ├── service/                 # Business Logic
│   │   ├── controller/              # REST Controllers
│   │   ├── security/                # JWT & Security
│   │   ├── config/                  # Configuration Classes
│   │   ├── util/                    # Utility Classes
│   │   └── dto/                     # Data Transfer Objects
│   ├── src/test/java/               # Unit Tests
│   ├── src/main/resources/
│   │   └── application.properties   # Configuration
│   └── pom.xml
│
├── frontend/                         # React Frontend
│   ├── src/
│   │   ├── components/              # Reusable Components
│   │   ├── pages/                   # Page Components
│   │   ├── services/                # API Services
│   │   ├── context/                 # Context API
│   │   ├── utils/                   # Utility Functions
│   │   ├── App.js
│   │   └── index.js
│   ├── public/
│   │   └── index.html
│   ├── package.json
│   └── .env
│
├── Abstract.md
├── Old Report.md
└── README.md
```

## Prerequisites

- Java 17 or higher
- Maven 3.6+
- Node.js 16+ and npm
- MySQL 5.7+ or PostgreSQL 12+
- Git

## Installation & Setup

### 1. Database Setup

**For MySQL:**
```bash
# Create database
CREATE DATABASE news_portal_db;
USE news_portal_db;
```

**For PostgreSQL:**
```bash
# Create database
createdb news_portal_db
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Update application.properties with your database credentials
# Edit: src/main/resources/application.properties
# - spring.datasource.url=jdbc:mysql://localhost:3306/news_portal_db
# - spring.datasource.username=your_username
# - spring.datasource.password=your_password
# - app.jwt.secret-key=your-secure-secret-key (change for production)
# - spring.mail.username=your-email@gmail.com
# - spring.mail.password=your-app-password

# Build the project
mvn clean build

# Run the backend
mvn spring-boot:run
```

The backend will start at `http://localhost:8080/api`

### 3. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Copy environment file
cp .env.example .env

# Update .env if needed
# Edit: .env
# - REACT_APP_API_BASE_URL=http://localhost:8080/api

# Install dependencies
npm install

# Run development server
npm start
```

The frontend will start at `http://localhost:3000`

## Configuration

All configuration is centralized in `application.properties`:

```properties
# Database
spring.datasource.url=jdbc:mysql://localhost:3306/news_portal_db
spring.datasource.username=root
spring.datasource.password=

# JWT
app.jwt.secret-key=your-secret-key
app.jwt.expiration-ms=86400000

# Email (Optional)
app.email.enabled=true
spring.mail.host=smtp.gmail.com
spring.mail.username=your-email@gmail.com

# Search
app.search.type=basic  # or advanced

# Pagination
app.pagination.default-page-size=10
app.pagination.max-page-size=100

# Trending
app.trending.days=30
app.trending.limit=3

# CORS
app.cors.allowed-origins=http://localhost:3000
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh token

### Posts
- `GET /api/posts` - Get all published posts (paginated)
- `GET /api/posts/:slug` - Get post by slug
- `POST /api/posts` - Create new post (authenticated)
- `PUT /api/posts/:id` - Update post (authenticated)
- `DELETE /api/posts/:id` - Delete post (authenticated)
- `GET /api/posts/trending` - Get trending posts
- `GET /api/posts/search?keyword=` - Search posts
- `POST /api/posts/:postId/like` - Like a post
- `POST /api/posts/:postId/unlike` - Unlike a post

### Categories
- `GET /api/categories` - Get all categories
- `POST /api/categories` - Create category (admin)
- `GET /api/categories/:categoryId/subcategories` - Get subcategories
- `POST /api/categories/:categoryId/subcategories` - Create subcategory (admin)

### Comments
- `GET /api/comments/post/:postId` - Get post comments (paginated)
- `POST /api/comments/post/:postId` - Create comment (authenticated)
- `DELETE /api/comments/:commentId` - Delete comment (authenticated)

### Users
- `GET /api/users/profile` - Get current user profile (authenticated)
- `PUT /api/users/profile` - Update user profile (authenticated)

## User Roles & Permissions

| Role | Permissions |
|------|------------|
| **VIEWER** | Read posts, browse categories, view comments |
| **WRITER** | VIEWER + Create own posts |
| **EDITOR** | WRITER + Edit all posts, approve comments |
| **ADMIN** | EDITOR + User management, category management |
| **SUPERUSER** | ADMIN + Full system access |

## Running Tests

### Backend Tests
```bash
cd backend
mvn test
```

### Frontend Tests
```bash
cd frontend
npm test
```

## Deployment

### Backend (Docker)
```dockerfile
FROM maven:3.8.1-openjdk-17 AS builder
WORKDIR /app
COPY . .
RUN mvn clean package

FROM openjdk:17
COPY --from=builder /app/target/*.jar app.jar
ENTRYPOINT ["java", "-jar", "app.jar"]
```

### Frontend (Docker)
```dockerfile
FROM node:18 AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

## Security Considerations

1. **JWT Secret**: Change the default JWT secret in production
2. **Database**: Use strong credentials and enable SSL
3. **CORS**: Configure allowed origins properly
4. **Email**: Use app passwords, never plain passwords
5. **Password Hashing**: BCrypt with 10 rounds (default)
6. **HTTPS**: Always use HTTPS in production

## Performance Optimization

1. **Database Indexing**: Indexes on frequently queried fields
2. **Pagination**: Default 10 items per page, max 100
3. **Caching**: Redis can be added for production
4. **Image Optimization**: Configure max upload size
5. **Query Optimization**: Using eager/lazy loading appropriately

## Future Enhancements

- [ ] Social login (Google, GitHub)
- [ ] Rich text editor (TinyMCE/CKEditor)
- [ ] Advanced search with Elasticsearch
- [ ] Redis caching layer
- [ ] Real-time notifications with WebSocket
- [ ] Post scheduling
- [ ] Analytics dashboard
- [ ] Video uploads
- [ ] Light/Dark theme toggle
- [ ] Multi-language support

## Troubleshooting

### Backend won't start
- Check database credentials
- Ensure MySQL/PostgreSQL is running
- Check port 8080 is available

### Frontend can't connect to backend
- Verify backend is running on 8080
- Check CORS configuration
- Check `REACT_APP_API_BASE_URL` in .env

### Database migrations fail
- Ensure database user has create/alter privileges
- Check SQL syntax compatibility

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit changes
4. Push to branch
5. Create pull request

## License

This project is open source and available under the MIT License.

## Support

For issues and questions:
1. Check existing GitHub issues
2. Create new issue with detailed description
3. Provide backend logs and error messages

## Authors

- News Portal Development Team

---

**Last Updated**: February 2024
**Version**: 1.0.0
