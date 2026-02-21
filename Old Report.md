
TABLE OF CONTENTS
SUPERVISOR’S RECOMMENDATION	2
LIST OF FIGURES	4
LIST OF ABBREVIATIONS	5
CHAPTER 1:  INTRODUCTION	6
1.1 Background	6
1.2 Objectives	6
1.3 Scope	6
1.4 Project Timeline	7
CHAPTER 2: SYSTEM ANALYSIS	8
2.1 System Overview	8
2.2 Functional Requirements	8
2.2.1 Use Case Diagram	9
2.3 Non-Functional Requirements	10
CHAPTER 3: SYSTEM DESIGN	11
3.1 System Architecture	11
3.2 Database Design	12
3.3 User Interface Design	14
CHAPTER 4: IMPLEMENTATION	16
4.1 Tools and Technologies Used	16
4.2 Module Description	16
4.2.1 Backend Modules (Django)	16
4.2.2 Frontend Modules (Next.js)	17
4.3 Key Features and Code Explanation	19
4.4 Testing	20
CHAPTER 5: RESULTS AND DISCUSSION	21
5.1 System Implementation	21
5.2 Key Limitations	21
5.3 Learning Outcomes	21
CHAPTER 6. CONCLUSION	22
6.1 Conclusion	22
6.2 Future Enhancements	22
CHAPTER 7: APPENDICES	23
Appendix A: Frontend User Interface Screenshots	23
Appendix B: Backend Admin Interface Screenshots	28

LIST OF FIGURES
Figure 1.1 Gantt Chart – Project Schedule	7
Figure 2.1 Use Case Diagram for News Portal	10
Figure 3.1 Client Server Architecture Pattern	11
Figure 3.2 Databse Diagram	13


LIST OF ABBREVIATIONS
API
Application Programming Interface
CMS
Content Management System
CORS
Cross-Origin Resource Sharing
CRUD
Create Read Update Delete
CSRF
Cross-Site Request Forgery
CSS
Cascading Style Sheets
GIF
Graphics Interchange Format
HTML
HyperText Markup Language
HTTP
HyperText Transfer Protocol
JPEG
Joint Photographic Experts Group
JSON
JavaScript Object Notation
JSX
JavaScript XML
JWT
JSON Web Token
ORM
Object-Relational Mapping
PBKDF
Password-Based Key Derivation Function
PNG
Portable Network Graphics
REST
Representational State Transfer
SEO
Search Engine Optimization
SOLID
Single Responsibility Open–Closed Liskov Substitution Interface Segregation Dependency Inversion
SQL
Structured Query Language
URL
Uniform Resource Locator
WYSIWYG
What You See Is What You Get



CHAPTER 1:  INTRODUCTION
1.1 Background
A news portal is a web application enabling content creators to publish and share articles with global audiences. These platforms serve as essential channels for information dissemination, knowledge sharing, and community engagement, providing structured content management, user interaction features, and responsive cross-device interfaces.
Modern news portals have evolved from static websites to sophisticated systems supporting rich media, user authentication, hierarchical organization, and real-time interactions. They serve diverse purposes—personal blogs, corporate sites, community forums, and educational platforms.
This project implements a full-featured news portal demonstrating contemporary web development practices, RESTful API architecture, and modern frontend frameworks. It addresses the need for scalable, maintainable, and user-friendly content management solutions.
1.2 Objectives
The primary objectives of this project are:
Develop a Complete Content Management System: Create a robust platform for creating, managing, and publishing articles with rich content including text, images, and markdown formatting.
Implement Secure Authentication and Authorization: Build a role-based access control system (Viewer, Writer, Editor, Admin, Superuser) with JWT authentication.
Create an Intuitive User Interface: Design a responsive, modern interface that provides excellent user experience across all devices.
Enable Content Organization and Discovery: Implement hierarchical categories, filtering, and trending and related posts algorithms to help users discover relevant content.
Demonstrate Modern Web Architecture: Showcase RESTful API backend with decoupled frontend application following industry best practices.
1.3 Scope
This project focuses on developing a news portal web application with the following core features:
User Management:
User registration and authentication with JWT tokens
Role-based access control (Viewer, Writer, Editor, Admin, Superuser)
User profiles with avatars and biographies
Content Management:
Create, edit, and delete articles with markdown support
Featured image uploads
Post status workflow (Draft, Published, Archived)
Content Organization:
Hierarchical categories and subcategories
Flexible tagging system
Filtering capabilities
User Interface:
Responsive design across all devices
Homepage with trending and categorized posts
Post detail pages with full content rendering and related posts
Search functionality across titles and content
Pagination and loading states
1.4 Project Timeline

 
Figure 1.1 Gantt Chart – Project Schedule

CHAPTER 2: SYSTEM ANALYSIS
2.1 System Overview
The News Portal Web Application follows a modern three-tier client-server architecture with clear separation between presentation, application, and data layers. This decoupled design promotes independent scaling, parallel development, and maintainable code evolution.
High-Level Architecture
The Presentation Layer (Next.js/React) manages user interface rendering, client-side routing, and API communication, providing responsive experiences across all devices. The Application Layer (Django REST Framework) exposes RESTful endpoints, enforces business logic, validates data, and handles authentication/authorization. The Data Layer (SQLite) persists application data with referential integrity constraints and query-optimized indexes.
System Workflow
Anonymous users access the platform to browse trending posts, filter by categories, search content, and view articles. Authenticated writers and editors receive JWT tokens upon login, enabling them to create and manage posts, upload images, engage through likes and comments, and access personalized features. Administrators possess full system access including user management, content moderation, category administration, and the ability to edit or delete any content across the platform.
Communication Pattern
The frontend initiates HTTP requests to backend API endpoints, which validate requests, process business logic, and query the database. Database results are serialized to JSON and returned to the frontend, which updates the user interface reactively. This stateless communication pattern enables horizontal scaling and clear separation of concerns.
Key Features at Work
Content is delivered through paginated endpoints with a trending algorithm that calculates popularity based on views within the last 30 days. Dynamic category filtering enables efficient content discovery. The user experience features progressive loading with skeleton screens, optimistic UI updates for perceived responsiveness, error boundaries for graceful failure handling, and theme switching for personalization. Security is enforced through JWT-based stateless authentication, role-based API permissions, CSRF protection on mutations, and rate limiting to prevent abuse of the backend Content Management System.
2.2 Functional Requirements
User Management: Users register with email/password with role-based privileges.
Content Management: Users create posts with markdown and images that can be saved as drafts, published publicly, or archived. Authors manage their own posts while Editors/Admins can modify any content.
Content Organization: Content is organized using two-tier categories/subcategories and flexible tags. Users can filter posts across categories and subcategories.
User Interface: The responsive interface displays trending posts, category-organized content, and paginated post lists. Individual post pages show full content with related posts.
2.2.1 Use Case Diagram
Actors and Their Roles
The system defines three primary actor types, each with distinct capabilities and access levels:
Visitor (Anonymous User)
Role: Unauthenticated public user
Access Level: Frontend read-only operations
Capabilities: Browse content, filter and read posts.
CMS User (Content Creator/Editor)
Role: Authenticated content contributor
Access Level: Backend content management with role-based permissions
Capabilities: Create/edit/delete own posts, manage drafts, upload images, add tags
Admin (System Administrator)
Role: Full system administrator
Access Level: Complete backend access including user and system management
Capabilities: All CMS User actions plus user management, category administration, comment moderation, system configuration

Use Case Diagram

Figure 2.1 Use Case Diagram for News Portal
2.3 Non-Functional Requirements
Performance: The system ensures fast response times, with pages loading quickly and smoothly for users. The application displays content efficiently through organized data presentation, optimized storage retrieval, and properly sized images.
Security: User passwords are stored securely using industry-standard protection methods. The system verifies user identity for sensitive operations and ensures users can only access features appropriate to their role.
Usability: The interface works seamlessly across all devices from smartphones to desktop computers, providing easy-to-understand navigation and helpful feedback when users interact with the system.
Reliability: The system remains available and functional during normal operations, handles errors gracefully without crashing, and maintains data accuracy even when multiple users access the system simultaneously.
CHAPTER 3: SYSTEM DESIGN
3.1 System Architecture
The News Portal Web Application follows a three-tier architecture pattern, separating concerns into distinct layers that communicate through well-defined interfaces. This architecture promotes maintainability, scalability, and independent evolution of system components.
Architecture Pattern: Client-Server with RESTful API

Figure 3.1 Client Server Architecture Pattern
Architecture Components
The system consists of three interconnected layers that work together to deliver the complete application experience.
Client Layer (Frontend): The frontend is built with Next.js and React, providing a modern single-page application experience with server-side rendering for improved performance and SEO. The interface is composed of reusable React components including navigation bars, post cards, category sections, and related contents displays. An API client layer handles all communication with the backend using Axios, automatically managing authentication tokens and error responses. State management relies on React’s built-in hooks for component-level state and the Context API for application-wide concerns like theme preferences.
Application Layer (Backend): The backend exposes RESTful API endpoints through Django REST Framework, handling all business logic and data operations. URL routing directs requests to appropriate endpoints for categories, posts, comments, and authentication. A middleware stack processes each request through security checks, CORS handling, and authentication validation. ViewSets implement the core functionality for each resource type, including filtering, pagination, and access control. Serializers transform data between JSON and Python objects while validating inputs and managing complex nested relationships. Permission classes enforce role-based access control, ensuring users can only perform authorized actions.
Data Layer: The database stores all application data using Django’s ORM with models for users, roles, categories, posts, and tags. Relationships between models use foreign keys and many-to-many connections to maintain data integrity. User-uploaded files including avatars and post images are stored in an organized media directory structure, with the application serving these files alongside the API responses.
3.2 Database Design
The database schema is designed following normalization principles to ensure data integrity, minimize redundancy, and optimize query performance. The schema uses Django ORM models with appropriate relationships and constraints.


Figure 3.2 Databse Diagram
Table Descriptions
The database schema consists of eight interconnected tables that work together to support the application’s functionality. The User table extends Django’s AbstractUser to store account information including username, email (both unique), hashed passwords using PBKDF2, profile avatars, and biographies. Each user is classified by a UserType (Human, AI, or Bot) and assigned a UserRole (Viewer, Writer, Editor, Admin, or Superuser) that determines their permission level. Users can author posts and comments, and like posts through many-to-many relationships.
Content organization uses a two-tier structure with Category and Subcategory tables. Categories serve as top-level classifications with unique names and slugs, an active flag to control visibility, and one-to-many relationships to both subcategories and posts. Subcategories provide finer-grained organization within their parent categories. The Post table forms the core content entity, storing titles, unique slugs, markdown-supported content, excerpts, optional featured images, and publication status (draft, published, or archived). Posts track view counts, link to authors through foreign keys, belong to categories and optional subcategories, and can be tagged with multiple labels through the Tag table’s many-to-many relationship.
Database Normalization
The schema follows Third Normal Form (3NF) principles. First Normal Form is achieved through primary keys on all tables, elimination of repeating groups, and atomic column values. Second Normal Form compliance ensures all non-key attributes fully depend on the primary key with no partial dependencies. Third Normal Form is maintained by removing transitive dependencies—separate UserType and UserRole tables eliminate redundancy, and the Category-Subcategory hierarchy is properly normalized without storing derived data.
3.3 User Interface Design
The user interface employs a modern dark theme with responsive design principles, focusing on accessibility and user experience. The design follows a mobile-first approach with fluid breakpoints for tablet and desktop viewports.
Design Principles
The interface maintains visual consistency through uniform color schemes, typography, and component styling across all pages. Semantic HTML ensures proper accessibility and keyboard navigation support, while performance optimizations include lazy loading images, code splitting by route, and skeleton screens during data fetching. User feedback is provided through clear loading states, contextual error messages, and success notifications.
Color Scheme
The dark theme uses a charcoal background for main content areas with lighter gray cards for visual hierarchy. Text appears in white for primary content with muted gray for metadata. Blue accents highlight interactive elements, while red and green indicate error and success states respectively.
Typography
System sans-serif fonts ensure native performance across platforms. Headings range from 1.5rem to 2.5rem in bold weight, while body text maintains 1rem base size at normal weight. Metadata uses 0.875rem sizing for secondary information. Line heights of 1.5-1.75 optimize readability across content types.
Loading and Error States
Loading states display skeleton screens with pulse animations for content areas and spinners for button actions. Error states present user-friendly messages with retry options while maintaining layout structure. Empty states provide contextual illustrations with calls-to-action, such as “No posts found” for filtered views or “Be the first to comment” for empty comment sections.

CHAPTER 4: IMPLEMENTATION
4.1 Tools and Technologies Used
Backend Technologies
Python & Django: Core web framework (Django) with ORM and admin interface
Django REST Framework: API development toolkit with serialization and authentication
JWT Authentication: Token-based stateless authentication using djangorestframework-simplejwt 
SQLite: Database management for development
Image Processing: Pillow library for handling image uploads
Additional Libraries: django-cors-headers, python-dotenv, markdown, django-mptt
Frontend Technologies
Next.js & React: Frontend framework with server-side rendering and routing (Next.j, React)
TypeScript: Type-safe JavaScript development
Tailwind CSS: Utility-first styling framework
Axios: HTTP client for API communication
React Markdown: Markdown rendering with remark-gfm support
Development Tools
Git & GitHub: Version control and collaboration
VS Code: Integrated development environment
ESLint: Code quality and style enforcement
Browser DevTools: Frontend debugging and inspection
4.2 Module Description
The application is organized into distinct modules, each responsible for specific functionality. This modular architecture promotes code reusability, maintainability, and separation of concerns.
4.2.1 Backend Modules (Django)
User Management Module
The user management module handles all aspects of user accounts, authentication, and authorization. It extends Django’s built-in user system with custom fields including profile avatars, biographies, user types (Human, AI, or Bot), and roles that determine permission levels. The system defines five distinct roles—Viewer, Writer, Editor, Admin, and Superuser—each with progressively greater access to platform features. When new users register, they are automatically assigned the Viewer role, which grants read-only access to public content. Serializers convert user data between database models and JSON format for API communication, while views handle profile retrieval and updates with appropriate permission checks.
Authentication Module
The authentication module manages user login and token-based security using JSON Web Tokens (JWT). When users successfully log in, the system generates two tokens: a short-lived access token for making authenticated requests, and a longer-lived refresh token for obtaining new access tokens without re-entering credentials. This approach balances security with user convenience. The system implements token rotation and blacklisting to prevent replay attacks. Three API endpoints support the complete authentication workflow: obtaining initial tokens through login, refreshing expired access tokens, and registering new user accounts.
Content Management Module
The content management module handles all article operations including creation, editing, publication, and deletion. Posts contain title, content, optional featured images, publication status, and metadata like view counts and timestamps. The system automatically generates URL-friendly slugs from post titles and sets publication timestamps when posts are published. View tracking increments the view count when posts are accessed, storing this metric for trending algorithm calculations. Posts progress through three states: draft (visible only to authors), published (public), and archived (hidden but preserved). Serializers optimize data transfer for different operations, with one version for reading full post details and another streamlined for creation and updates.
Category Management Module
The category module provides two-tier hierarchical content organization with top-level categories and subcategories beneath them. Categories can be marked active or inactive, allowing administrators to control visibility without deleting data. The system exposes API endpoints for retrieving categories and their associated subcategories, enabling dynamic filtering interfaces that adapt based on user selections. This structure balances flexible content classification with manageable taxonomy complexity.
Tag Module
The tagging module provides flexible content classification through many-to-many relationships between posts and tags. Unlike hierarchical categories, tags can be created organically as authors add them to posts, allowing natural classification that evolves with content. The system automatically generates URL-friendly slugs from tag names for consistent routing and bookmarkable filtered views.
Trending Algorithm Module
The trending algorithm identifies popular content by analyzing recent engagement. It filters published posts from the last 30 days, orders them by view count, and returns the top 3 most-viewed articles. If fewer than 3 recent posts exist, the system falls back to all-time top performers. This approach highlights fresh, engaging content while ensuring the trending section always displays relevant posts.
4.2.2 Frontend Modules (Next.js)
API Client Module
This module centralizes all backend communication using Axios. It configures a base instance with the API URL, timeout settings, and standard headers. The module exports functions for each API operation: fetching posts with optional filters, retrieving trending content, getting individual post details, managing categories and subcategories, toggling likes, and submitting comments. Error handling wraps each function to catch network failures and provide meaningful feedback to users.
Page Components Module
Next.js pages define the application’s routes and handle data fetching. The homepage combines trending posts, category sections, and a paginated post list. A dedicated posts page shows all published articles, while dynamic routes render individual posts and category-specific views. Pages leverage server-side rendering to fetch data before sending HTML to browsers, improving SEO and initial load times. The root layout wraps all pages with the navigation bar and footer.
UI Components Module
Reusable components build the interface consistently across pages. The navbar handles navigation and authentication state. Post cards display preview information including images, titles, excerpts, and metadata in a responsive format. Category and trending sections fetch and present their specific content. The main post list includes pagination controls and loading states. The comment section recursively renders nested replies and provides forms for authenticated users. Additional components handle footers, theme switching, and pagination controls through clean prop interfaces.
Type Definitions Module
TypeScript interfaces ensure type safety throughout the application. Interfaces define the structure of posts (with metadata, author details, categories, and images), categories (with subcategory relationships), and comments (with nested replies). Union types restrict status fields to valid values, while optional properties clearly indicate nullable data. These types enable compile-time error checking and improve developer experience with autocomplete.
State Management
The application manages state using React’s built-in hooks rather than external libraries. Components use useState for local data like post collections, loading flags, and error messages. The useEffect hook coordinates side effects including API calls and data fetching, automatically handling cleanup and dependencies. For global concerns like theme preferences, the Context API provides shared state without prop drilling. This approach creates predictable data flow where components fetch their data, manage loading states locally, and update based on state changes.
Styling Module
Tailwind CSS provides the styling foundation through utility-first classes. The configuration extends default themes with custom brand colors for the dark interface aesthetic. Most styles apply Tailwind utilities directly in JSX for rapid development. CSS modules handle complex component-specific styles when traditional CSS organization benefits clarity. Global styles establish baseline typography and browser resets while defining custom properties that Tailwind utilities reference.
4.3 Key Features and Code Explanation
This section details the implementation of critical features demonstrating the system’s functionality.
JWT Authentication System
Overview: Implements stateless authentication using JSON Web Tokens for secure sessions without server-side storage.
Configuration: 1-day access tokens, 7-day refresh tokens, token rotation with blacklist, HS256 algorithm, Bearer auth headers.
Authentication Flow: User submits credentials to /api/auth/token/, backend validates and generates signed tokens, frontend stores tokens in localStorage, requests include token in Authorization header, Axios interceptors handle token refresh on 401 errors.
Security Features: Cryptographically signed tokens, short-lived access tokens, automatic token rotation, blacklist mechanism prevents replay attacks.
Homepage Layout
Structure: The homepage combines multiple dynamic sections including a trending posts carousel featuring the top 3 most-viewed articles, category sections displaying posts grouped by content type, and a paginated all-posts feed.
Responsive Design: Implements mobile-first layout with single-column view on smartphones, two-column grid on tablets, and three-column layout on desktop screens. Breakpoints at 768px and 1024px ensure optimal viewing across all devices.
Performance: Uses server-side rendering for initial page load, lazy loading for images, and code splitting to minimize bundle size.
Post List Page
Features: Displays all published posts in a paginated grid format with search and filter capabilities. Each post card shows featured image, title, excerpt, author information, category badges, and engagement metrics (views, likes, comments).
Filtering System: Multi-select category filtering with cascading subcategories, AND logic for multiple selections, real-time post updates without page refresh.
Pagination: Server-side pagination with configurable page size (default 10 items, maximum 100), navigation controls with page numbers, and automatic scroll-to-top on page change.
Post Detail Page
Content Rendering: Markdown content converted to HTML with syntax highlighting for code blocks, responsive images, and proper heading hierarchy. Posts display full metadata including author profile, publication date, view count, and category tags.
Engagement Features: Like/unlike functionality with real-time count updates, nested comment system supporting unlimited reply depth, optional comment moderation system (comments are auto-approved by default but can be moderated by administrators).
Related Content: Displays up to 3 related posts at the bottom of each article. The algorithm first attempts to find posts from the same subcategory, then falls back to posts from the same category if fewer than 3 matches are found, ensuring relevant content recommendations.
Category Pages
Dynamic Routing: URL structure follows /category/[slug] and /subcategory/[slug] patterns for clean, SEO-friendly URLs.
Content Organization: Shows all posts belonging to selected category/subcategory with same pagination and filtering features as main post list. Breadcrumb navigation helps users track their location within the content hierarchy.
Admin Panel
Content Management: Django admin interface provides complete CRUD operations for all models including posts, categories, tags, users, and comments. Rich admin customizations include list filters, search fields, and bulk actions.
Media Management: Integrated file upload with validation for images (5MB maximum file size, JPEG/PNG/GIF formats supported). Images are organized in a structured media directory (avatars/ for user profiles, blog/images/ for post content).
User Management: Administrators can manage user roles, permissions, and account status. Support for five role types (Viewer, Writer, Editor, Admin, Superuser) with granular permission control.
Responsive Design
Breakpoint System: Mobile-first approach with three main breakpoints (mobile < 768px, tablet 768-1024px, desktop > 1024px). Components adapt layout, typography, and spacing based on viewport size.
Touch Optimization: Mobile interface includes larger tap targets, swipe gestures for navigation, and optimized form inputs for touch keyboards.
Performance Considerations: Responsive images with multiple sizes, conditional loading of desktop-only features, and optimized CSS for faster rendering on mobile devices.
4.4 Testing
The application undergoes comprehensive testing to ensure functionality and quality.
Manual Testing
Manual testing validates the complete user experience across all workflows and features. Testing covers user account management with registration, login, and profile updates; post management including creation, editing, and deletion with proper permissions; content discovery through pagination, filtering, search, and category browsing; responsive design behavior across mobile, tablet, and desktop devices; performance characteristics ensuring acceptable load times; and error handling to confirm graceful management of invalid inputs and edge cases. This validation ensures the application delivers a reliable, intuitive, and satisfying user experience across all supported scenarios.

CHAPTER 5: RESULTS AND DISCUSSION
5.1 System Implementation
The News Portal Web Application has been successfully developed and deployed with all core features operational. The system includes a responsive homepage with trending posts and category sections, detailed post pages with markdown rendering, category filtering with pagination, and a Django admin panel for content management.
5.2 Key Limitations
Technical: SQLite is not suitable for production (lacks scalability and concurrent write performance). No caching layer (Redis) implemented. Missing OAuth social login, email notifications, and two-factor authentication.
Functional: No rich text editor (markdown only), video upload support, or post scheduling. Search is basic text matching without advanced features. Analytics are limited to simple view counts.
Infrastructure: No CI/CD pipeline, application monitoring, or error tracking service configured.
5.3 Learning Outcomes
This project provided comprehensive full-stack development experience including RESTful API design with Django REST Framework, modern frontend development with Next.js and React, TypeScript for type safety, JWT authentication implementation, database design and optimization, responsive UI development with Tailwind CSS, and version control with Git. Key skills acquired include component-based architecture, state management, API integration, testing strategies, and problem-solving through debugging and performance optimization

CHAPTER 6. CONCLUSION
6.1 Conclusion
The News Portal Web Application successfully demonstrates modern web development principles through a fully functional content management platform. The project achieved all primary objectives by implementing user authentication, content management with categories and tags and filtering capabilities, responsive design, and a comprehensive admin interface.
Key Achievements: The application leverages industry-standard technologies (Django REST Framework, Next.js, TypeScript) with a scalable client-server architecture. It provides an intuitive user experience across all devices and maintains high code quality through testing and documentation.
Skills Demonstrated: This project showcases full-stack development proficiency including RESTful API design, modern frontend frameworks, database optimization, security implementation (JWT authentication, role-based access control), and software engineering best practices (SOLID principles, separation of concerns).
The News Portal serves as a strong foundation that could be extended into a production-ready application with infrastructure improvements and additional features.
6.2 Future Enhancements
High-Priority Improvements:
Rich Text Editor: WYSIWYG editor (TinyMCE/CKEditor) replacing markdown for easier content creation
Advanced Search: Article Search integration with autocomplete, filters, and result highlighting
Light Theme: Implement light and dark theaming
Platform Enhancements:
Database Migration: Move to PostgreSQL with replication for production scalability
Content Features: Video/audio support, post scheduling and SEO optimization
CHAPTER 7: APPENDICES
Appendix A: Frontend User Interface Screenshots
Homepage

Homepage Screenshot
The homepage displays trending posts, category sections, and the latest articles with a clean, dark-themed interface optimized for readability.
Post List Page

Post List Page Screenshot
The post list page shows all published articles in a responsive grid layout with filtering and pagination controls.
Post Detail Page

Post Detail Page Screenshot
Individual post pages display full content with markdown rendering, and related posts.
Category Page

Category Page Screenshot
Category-specific pages provide filtered browsing with subcategory.
Mobile Responsive View

Mobile View Screenshot
The responsive design adapts seamlessly to mobile devices with touch-optimized controls and single-column layouts.
Appendix B: Backend Admin Interface Screenshots
Django Admin Dashboard

Admin Dashboard Screenshot
The Django admin interface provides comprehensive content management capabilities with an intuitive navigation structure.

Post Management

Admin Post Management Screenshot
Post management interface allows bulk actions, filtering, and inline editing of articles.

User Management

Admin User Management Screenshot
User administration panel enables role assignment, account management, and permission configuration.

Category Management

Admin Category Management Screenshot
Category management interface supports hierarchical organization with active/inactive status control.
