#!/bin/bash

# Create base project directory
mkdir -p spotify-prism
cd spotify-prism || exit

# Top-level files
touch .env.local next.config.js tailwind.config.ts

# Public folder and contents
mkdir -p public/icons
touch public/manifest.json

# src/app structure
mkdir -p src/app/callback src/app/dashboard
touch src/app/layout.tsx src/app/page.tsx \
      src/app/callback/page.tsx \
      src/app/dashboard/page.tsx

# src/components structure
mkdir -p src/components/dom src/components/canvas
touch src/components/dom/LoginButton.tsx \
      src/components/dom/TrackList.tsx \
      src/components/dom/Player.tsx \
      src/components/canvas/Scene.tsx \
      src/components/canvas/World.tsx \
      src/components/canvas/Monoliths.tsx \
      src/components/canvas/Effects.tsx

# src/lib structure
mkdir -p src/lib
touch src/lib/spotify.ts src/lib/store.ts src/lib/types.ts src/lib/utils.ts

# src/styles structure
mkdir -p src/styles
touch src/styles/globals.css

echo "✅ Folder tree for spotify-prism created successfully!"
