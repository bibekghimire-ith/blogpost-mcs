# Stage 1: Build the application
FROM maven:3.9.4-eclipse-temurin-17 AS builder

WORKDIR /app

# Copy pom.xml and download dependencies
COPY pom.xml .
RUN mvn dependency:resolve dependency:resolve-plugins -q || true

# Copy source code
COPY src ./src

# Build the application
RUN mvn clean package -DskipTests -q

# Stage 2: Runtime
FROM eclipse-temurin:17-jre-alpine

WORKDIR /app

# Copy the built jar from builder stage
COPY --from=builder /app/target/news-portal-backend-1.0.0.jar app.jar

# Create upload directory
RUN mkdir -p /app/uploads

# Expose port
EXPOSE 8085

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD sh -c 'wget -q -O /dev/null http://localhost:8085/api || exit 1'

# Run the application
ENTRYPOINT ["java", "-jar", "app.jar"]
