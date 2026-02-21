#!/bin/bash

# News Portal Docker Setup Script
# This script helps set up Docker and start the containers

set -e

echo "=================================================="
echo "News Portal Docker Setup Script"
echo "=================================================="

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "Error: Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker daemon is running
if ! docker info &> /dev/null; then
    echo "Error: Docker daemon is not running. Please start Docker."
    echo "Try: sudo systemctl start docker"
    exit 1
fi

# Configure Docker to run without sudo (optional)
if ! docker ps &> /dev/null; then
    echo ""
    echo "Docker requires sudo. Attempting to configure without sudo..."
    echo ""
    
    # Check if user is in docker group
    if ! groups $USER | grep -q docker; then
        echo "Adding $USER to docker group..."
        sudo usermod -aG docker $USER
        echo ""
        echo "Please run the following command to activate new group membership:"
        echo "  newgrp docker"
        echo ""
        echo "Then run this script again."
        exit 0
    fi
fi

# Stop any existing containers
echo "Stopping any existing containers..."
docker-compose down 2>/dev/null || true

# Remove old volumes if they exist (optional - comment out to keep data)
# docker volume rm newsportal_mysql_data newsportal_uploads_data 2>/dev/null || true

# Build and start services
echo ""
echo "Building Docker images (this may take a few minutes)..."
echo ""

docker-compose up --build

echo ""
echo "=================================================="
echo "Services are starting!"
echo "=================================================="
echo ""
echo "Access the application:"
echo "  Frontend:  http://localhost:3000"
echo "  Backend:   http://localhost:8080/api"
echo "  Database:  localhost:3307 (from host machine)"
echo ""
echo "Database credentials:"
echo "  Username: newsportal"
echo "  Password: newsportal123"
echo ""
echo "To stop the services, press Ctrl+C"
echo ""
