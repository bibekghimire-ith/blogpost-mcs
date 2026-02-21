#!/bin/bash

echo "==================================="
echo "News Portal - Quick Start Script"
echo "==================================="
echo ""

# Check prerequisites
echo "Checking prerequisites..."
if ! command -v java &> /dev/null; then
    echo "❌ Java not found. Please install Java 17+"
    exit 1
fi

if ! command -v mvn &> /dev/null; then
    echo "❌ Maven not found. Please install Maven"
    exit 1
fi

if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js 16+"
    exit 1
fi

echo "✓ All prerequisites found"
echo ""

# Start backend
echo "Starting backend server..."
cd backend
mvn spring-boot:run &
BACKEND_PID=$!
echo "Backend started with PID: $BACKEND_PID"
echo ""

# Wait for backend to start
sleep 10

# Start frontend
echo "Starting frontend server..."
cd ../frontend
npm start &
FRONTEND_PID=$!
echo "Frontend started with PID: $FRONTEND_PID"
echo ""

echo "==================================="
echo "✓ News Portal is starting!"
echo "==================================="
echo ""
echo "Backend: http://localhost:8080/api"
echo "Frontend: http://localhost:3000"
echo ""
echo "To stop servers, run:"
echo "  kill $BACKEND_PID $FRONTEND_PID"
echo ""

# Keep the script running
wait
