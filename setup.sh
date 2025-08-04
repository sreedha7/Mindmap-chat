#!/bin/bash

echo "========================================"
echo "MindMap Chat - Setup Script"
echo "========================================"
echo

echo "Checking Node.js installation..."
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js is not installed!"
    echo "Please install Node.js from https://nodejs.org"
    echo "Then run this script again."
    exit 1
fi

echo "Checking npm installation..."
if ! command -v npm &> /dev/null; then
    echo "ERROR: npm is not installed!"
    echo "Please install Node.js from https://nodejs.org"
    echo "Then run this script again."
    exit 1
fi

echo "Node.js and npm are installed."
echo

echo "Installing dependencies..."
npm install
if [ $? -ne 0 ]; then
    echo "ERROR: Failed to install dependencies!"
    echo "Please check your internet connection and try again."
    exit 1
fi

echo
echo "========================================"
echo "Setup completed successfully!"
echo "========================================"
echo
echo "To start the application, run:"
echo "npm start"
echo
echo "The app will open at: http://localhost:3000"
echo 