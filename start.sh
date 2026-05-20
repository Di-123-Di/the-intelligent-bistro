#!/bin/bash
echo "🍽️  Starting The Intelligent Bistro..."

# Start backend
cd "$(dirname "$0")/backend"
npm start &
BACKEND_PID=$!
echo "✅ Backend running (PID $BACKEND_PID) on http://localhost:3001"

# Start frontend
cd "$(dirname "$0")/frontend"
echo "📱 Starting Expo frontend..."
npx expo start

# Cleanup on exit
trap "kill $BACKEND_PID 2>/dev/null" EXIT
