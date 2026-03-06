# Horror Escape Room Game - Setup Guide

This guide will help you set up and run the Horror Escape Room game.

## Prerequisites

- Node.js (v18 or higher)
- npm (v9 or higher)
- Modern web browser with WebGL 2.0 support

## Installation Steps

### 1. Install Dependencies

Navigate to the project root directory and run:

```bash
npm install
```

This will install:
- **three** (v0.160.0): 3D rendering engine
- **howler** (v2.2.4): Audio library
- **vite** (v5.0.0): Build tool and dev server
- **vitest** (v1.1.0): Testing framework
- **fast-check** (v3.15.0): Property-based testing library

### 2. Start Development Server

```bash
npm run dev
```

This will:
- Start the Vite development server on http://localhost:3000
- Enable hot module replacement (HMR) for fast development
- Proxy API requests to the backend server (if running)

### 3. Access the Game

Open your browser and navigate to:
```
http://localhost:3000/escape-room.html
```

## Backend Setup

The game requires the backend server to be running for authentication and save functionality.

### 1. Navigate to Backend Directory

```bash
cd backend
```

### 2. Install Backend Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy the example environment file:
```bash
cp .env.example .env
```

Edit `.env` and configure:
- MongoDB connection string
- JWT secret
- Server port (default: 5000)

### 4. Start Backend Server

```bash
npm start
```

The backend will run on http://localhost:5000

## Building for Production

### 1. Build the Project

```bash
npm run build
```

This will:
- Bundle and minify all JavaScript files
- Optimize assets
- Generate source maps
- Output to the `dist/` directory

### 2. Preview Production Build

```bash
npm run preview
```

This starts a local server to preview the production build.

### 3. Deploy

Upload the contents of the `dist/` directory to your web server.

## Testing

### Run All Tests

```bash
npm test
```

### Run Tests in Watch Mode

```bash
npm run test:watch
```

### Run Tests with UI

```bash
npm run test:ui
```

This opens an interactive test UI in your browser.

## Project Structure

```
horror-escape-room-game/
├── escape-room.html           # Game page
├── css/
│   └── escape-room.css        # Game styles
├── js/
│   └── escape-room/           # Game source code
│       ├── main.js            # Entry point
│       ├── engine/            # Core engine
│       ├── player/            # Player systems
│       ├── ai/                # Monster AI
│       ├── puzzles/           # Puzzle logic
│       ├── audio/             # Audio systems
│       ├── physics/           # Collision detection
│       ├── ui/                # User interface
│       ├── integration/       # Website integration
│       └── utils/             # Utilities
├── assets/
│   └── escape-room/           # Game assets
│       ├── models/            # 3D models (.glb)
│       ├── textures/          # Texture images
│       ├── audio/             # Sound files
│       └── levels/            # Level configs
├── tests/
│   └── escape-room/           # Test files
│       ├── unit/              # Unit tests
│       ├── properties/        # Property tests
│       └── e2e/               # E2E tests
├── package.json               # Dependencies
├── vite.config.js             # Build config
└── README-ESCAPE-ROOM.md      # Documentation
```

## Troubleshooting

### Port Already in Use

If port 3000 is already in use, you can specify a different port:

```bash
npm run dev -- --port 3001
```

### WebGL Not Supported

If you see a WebGL error:
1. Update your graphics drivers
2. Enable hardware acceleration in your browser
3. Try a different browser (Chrome/Firefox recommended)

### Backend Connection Failed

If the game can't connect to the backend:
1. Ensure the backend server is running on port 5000
2. Check the proxy configuration in `vite.config.js`
3. Verify CORS settings in the backend

### Assets Not Loading

If 3D models or audio files don't load:
1. Check that asset files are in the correct directories
2. Verify file paths in level configuration files
3. Check browser console for 404 errors

## Development Tips

### Hot Module Replacement

Vite provides instant updates when you save files. No need to refresh the browser!

### Browser DevTools

Press F12 to open browser DevTools:
- **Console**: View logs and errors
- **Network**: Monitor asset loading
- **Performance**: Profile frame rate
- **Application**: Inspect localStorage

### Testing During Development

Keep tests running in watch mode while developing:
```bash
npm run test:watch
```

Tests will automatically re-run when you save files.

## Next Steps

1. Review the design document: `.kiro/specs/horror-escape-room-game/design.md`
2. Check the task list: `.kiro/specs/horror-escape-room-game/tasks.md`
3. Read the requirements: `.kiro/specs/horror-escape-room-game/requirements.md`
4. Start implementing features according to the task order

## Support

For issues or questions:
1. Check the design and requirements documents
2. Review the test files for usage examples
3. Consult the Three.js documentation: https://threejs.org/docs/
4. Consult the Howler.js documentation: https://howlerjs.com/

Happy coding! 🎮👻
