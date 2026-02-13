#!/bin/bash

# 1. Install Tailwind and PostCSS
echo "Installing Tailwind CSS..."
npm install -D tailwindcss postcss autoprefixer @tailwindcss/forms @tailwindcss/container-queries

# 2. Install Capacitor Core and CLI
echo "Installing Capacitor..."
npm install @capacitor/core
npm install -D @capacitor/cli

# 3. Build the web app (required before add)
echo "Building web assets..."
npm run build

# 4. Add Android and iOS platforms
echo "Adding Mobile Platforms..."
npm install @capacitor/android @capacitor/ios
npx cap add android
npx cap add ios

echo "✅ Setup Complete!"
echo "To build and run:"
echo "  1. npx cap sync"
echo "  2. npx cap open android  (or ios)"
