# Horror Escape Room Game

A browser-based 3D horror escape room game built with Three.js, integrated with the existing horror-themed website.

## Overview

Players navigate through a haunted mansion environment, solving puzzles, collecting items, and avoiding a hostile AI-controlled monster while attempting to escape. The game integrates with the website's existing authentication, achievement, and profile systems.

## Technology Stack

- **Frontend Rendering**: Three.js (WebGL-based 3D engine)
- **Audio**: Howler.js for cross-browser audio compatibility
- **Build Tool**: Vite for fast development and optimized production builds
- **Testing**: Vitest for unit tests, fast-check for property-based testing
- **Backend**: Node.js/Express (existing)
- **Database**: MongoDB (existing)

## Project Structure

```
js/escape-room/
├── main.js                    # Game entry point
├── engine/                    # Core game engine
│   ├── GameEngine.js
│   ├── SceneManager.js
│   ├── AssetLoader.js
│   └── StateManager.js
├── player/                    # Player systems
│   ├── Player.js
│   ├── PlayerController.js
│   ├── Inventory.js
│   └── Camera.js
├── ai/                        # Monster AI
│   ├── Monster.js
│   ├── AIStateMachine.js
│   └── Pathfinding.js
├── puzzles/                   # Puzzle systems
│   ├── PuzzleManager.js
│   ├── KeyLockPuzzle.js
│   ├── CodePuzzle.js
│   └── HiddenObjectPuzzle.js
├── audio/                     # Audio systems
│   ├── AudioManager.js
│   └── SpatialAudio.js
├── physics/                   # Physics and collision
│   ├── CollisionSystem.js
│   └── BoundingBox.js
├── ui/                        # User interface
│   ├── HUDManager.js
│   ├── MainMenu.js
│   ├── PauseMenu.js
│   ├── InventoryUI.js
│   └── NotificationSystem.js
├── integration/               # Website integration
│   ├── GameIntegration.js
│   └── SaveSystem.js
└── utils/                     # Utilities
    ├── ErrorHandler.js
    ├── CrashRecovery.js
    └── ErrorLogger.js
```

## Installation

1. Install dependencies:
```bash
npm install
```

2. Start development server:
```bash
npm run dev
```

3. Build for production:
```bash
npm run build
```

## Development

### Running Tests

```bash
# Run all tests once
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with UI
npm run test:ui
```

### Testing Strategy

The project uses a dual testing approach:

- **Unit Tests**: Test specific examples, edge cases, and integration points
- **Property-Based Tests**: Verify universal properties across all inputs using fast-check

All property tests run a minimum of 100 iterations to ensure comprehensive coverage.

## Game Features

### Core Gameplay
- First-person 3D exploration
- WASD + mouse controls
- Inventory system (20 item capacity)
- Flashlight with toggle (F key)
- Interactive objects and puzzles

### Puzzle Types
- Key and lock puzzles
- Code entry puzzles (4-digit numeric, 6-character text)
- Hidden object collection

### Monster AI
- Patrol behavior with waypoints
- Chase behavior when player detected
- Attack behavior on collision
- Dynamic audio cues

### Audio System
- Ambient atmospheric sounds
- 3D positional audio
- Jump scares
- Environmental sound effects

### Integration Features
- User authentication (existing HorrorAuth system)
- Scare points rewards
- Achievement unlocking
- Profile statistics tracking
- Automatic save/load system

## Browser Compatibility

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

**Requirements**:
- WebGL 2.0 support
- Web Audio API support
- Pointer Lock API support
- Minimum resolution: 1280x720

## Performance Targets

- Load time: < 5 seconds
- Frame rate: 30+ FPS minimum, 60 FPS target
- Memory usage: < 500 MB RAM
- Asset size: < 50 MB total

## Configuration

Game settings can be adjusted in the Settings menu:
- Master volume
- Effects volume
- Ambient volume
- Graphics quality (Low/Medium/High)

Settings are persisted to browser localStorage.

## Development Roadmap

See `.kiro/specs/horror-escape-room-game/tasks.md` for the complete task list and implementation plan.

## License

MIT
