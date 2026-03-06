# Design Document: Horror Escape Room Game

## Overview

The Horror Escape Room Game is a browser-based 3D first-person horror experience built with Three.js that integrates seamlessly with the existing horror-themed website. Players navigate through a haunted mansion environment, solving puzzles, collecting items, and avoiding a hostile AI-controlled monster while attempting to escape. The game leverages the website's existing authentication, achievement, and profile systems to provide a cohesive user experience with persistent progress tracking and rewards.

### Design Goals

- Create an immersive 3D horror experience that runs smoothly in modern web browsers
- Integrate seamlessly with existing website systems (authentication, achievements, scare points, profiles)
- Provide engaging gameplay through puzzle-solving, exploration, and survival mechanics
- Ensure optimal performance across a range of devices (30+ FPS minimum)
- Support persistent game state with automatic saving and loading
- Deliver atmospheric horror through lighting, sound, and AI-driven threats

### Technology Stack

- **Frontend Rendering**: Three.js (WebGL-based 3D engine)
- **Game Framework**: Custom game engine built on Three.js
- **UI Framework**: React (for HUD and menus) or vanilla JavaScript with DOM manipulation
- **State Management**: Redux or custom state manager for game state
- **Physics**: Custom collision detection or lightweight physics library (cannon.js)
- **Audio**: Web Audio API with Howler.js for cross-browser compatibility
- **Backend**: Node.js/Express (existing)
- **Database**: MongoDB (existing)
- **Authentication**: Existing HorrorAuth system
- **Build Tools**: Webpack or Vite for bundling and optimization

## Architecture

### High-Level Architecture

The game follows a modular architecture with clear separation of concerns:

```
┌─────────────────────────────────────────────────────────────┐
│                        Game Page (HTML)                      │
│  ┌───────────────────────────────────────────────────────┐  │
│  │                    Game Container                      │  │
│  │  ┌─────────────────────────────────────────────────┐  │  │
│  │  │          Three.js Rendering Canvas              │  │  │
│  │  └─────────────────────────────────────────────────┘  │  │
│  │  ┌─────────────────────────────────────────────────┐  │  │
│  │  │              HUD Overlay (DOM/React)            │  │  │
│  │  └─────────────────────────────────────────────────┘  │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘

         ┌──────────────────────────────────────────────┐
         │           Game Engine Core                    │
         │  ┌────────────────────────────────────────┐  │
         │  │  Scene Manager  │  Asset Loader        │  │
         │  │  Game Loop      │  State Manager       │  │
         │  └────────────────────────────────────────┘  │
         └──────────────────────────────────────────────┘
                            │
         ┌──────────────────┴──────────────────────────┐
         │                                              │
    ┌────▼─────┐  ┌──────▼──────┐  ┌────▼─────┐  ┌───▼────┐
    │ Player   │  │   Monster   │  │  Puzzle  │  │ Audio  │
    │ System   │  │   AI System │  │  System  │  │ System │
    └────┬─────┘  └──────┬──────┘  └────┬─────┘  └───┬────┘
         │               │               │            │
    ┌────▼───────────────▼───────────────▼────────────▼────┐
    │              Physics & Collision System               │
    └───────────────────────────────┬───────────────────────┘
                                    │
         ┌──────────────────────────▼──────────────────────┐
         │         Integration Layer                        │
         │  ┌────────────────────────────────────────────┐ │
         │  │  HorrorAuth  │  HorrorStorage  │  Backend │ │
         │  │  Achievements│  Profile System │  API     │ │
         │  └────────────────────────────────────────────┘ │
         └─────────────────────────────────────────────────┘
```

### System Components

1. **Game Engine Core**: Central orchestrator managing the game loop, scene, and state
2. **Player System**: Handles player movement, camera control, inventory, and interactions
3. **Monster AI System**: Manages enemy behavior (patrol, chase, attack states)
4. **Puzzle System**: Handles puzzle logic, validation, and progression
5. **Audio System**: Manages ambient sounds, effects, and spatial audio
6. **Physics & Collision System**: Handles collision detection and response
7. **Integration Layer**: Bridges game systems with existing website infrastructure

### Data Flow

```mermaid
graph TD
    A[User Input] --> B[Input Handler]
    B --> C[Player System]
    C --> D[Physics System]
    D --> E[Collision Detection]
    E --> F{Collision?}
    F -->|Yes| G[Handle Collision]
    F -->|No| H[Update Position]
    G --> I[Update Game State]
    H --> I
    I --> J[Render Scene]
    I --> K[Update HUD]
    I --> L[Save System]
    L --> M[Backend API]
    M --> N[MongoDB]
```

## Components and Interfaces

### 1. Game Engine Core

**Purpose**: Central game loop and state management

**Key Classes**:

```javascript
class HorrorEscapeGame {
  constructor(config)
  async init()
  start()
  pause()
  resume()
  stop()
  update(deltaTime)
  render()
  saveGame()
  loadGame(saveData)
}

class SceneManager {
  constructor(renderer)
  createScene()
  loadLevel(levelConfig)
  addObject(object)
  removeObject(object)
  getObjectById(id)
  update(deltaTime)
}

class AssetLoader {
  constructor()
  async loadModel(path)
  async loadTexture(path)
  async loadAudio(path)
  async loadLevel(levelId)
  getLoadProgress()
}
```

**Interfaces**:

```typescript
interface GameConfig {
  containerId: string;
  levelId: string;
  userId: string;
  graphics: GraphicsSettings;
  audio: AudioSettings;
}

interface GameState {
  status: 'loading' | 'playing' | 'paused' | 'game_over' | 'escaped';
  player: PlayerState;
  monster: MonsterState;
  puzzles: PuzzleState[];
  inventory: InventoryState;
  doors: DoorState[];
  timestamp: number;
}
```

### 2. Player System

**Purpose**: Manage player character, movement, camera, and inventory

**Key Classes**:

```javascript
class Player {
  constructor(scene, spawnPoint)
  update(deltaTime)
  move(direction, speed)
  rotate(deltaX, deltaY)
  interact(object)
  collectItem(item)
  useItem(itemId, target)
  getPosition()
  getRotation()
  serialize()
}

class PlayerController {
  constructor(player, camera)
  handleKeyboard(event)
  handleMouse(event)
  handlePointerLock()
  update(deltaTime)
}

class Inventory {
  constructor(maxSlots = 20)
  addItem(item)
  removeItem(itemId)
  hasItem(itemId)
  getItem(itemId)
  isFull()
  serialize()
}
```

**Interfaces**:

```typescript
interface PlayerState {
  position: Vector3;
  rotation: Vector3;
  health: number;
  inventory: Item[];
  flashlightActive: boolean;
}

interface Item {
  id: string;
  type: 'key' | 'flashlight' | 'note' | 'tool';
  name: string;
  description: string;
  icon: string;
  metadata?: any;
}
```

### 3. Monster AI System

**Purpose**: Control enemy behavior and pathfinding

**Key Classes**:

```javascript
class Monster {
  constructor(scene, waypoints)
  update(deltaTime, playerPosition)
  setState(state)
  patrol()
  chase(target)
  attack(target)
  canSeePlayer(playerPosition)
  getPosition()
  serialize()
}

class AIStateMachine {
  constructor(monster)
  update(deltaTime)
  transitionTo(newState)
  getCurrentState()
}

class Pathfinding {
  constructor(navMesh)
  findPath(start, end)
  getNextWaypoint(currentPos, targetPos)
}
```

**Interfaces**:

```typescript
interface MonsterState {
  position: Vector3;
  rotation: Vector3;
  currentState: 'patrol' | 'chase' | 'attack';
  currentWaypoint: number;
  detectionRange: number;
  chaseSpeed: number;
  patrolSpeed: number;
}

interface Waypoint {
  position: Vector3;
  waitTime: number;
}
```

### 4. Puzzle System

**Purpose**: Manage puzzle logic and progression

**Key Classes**:

```javascript
class PuzzleManager {
  constructor()
  registerPuzzle(puzzle)
  checkPuzzle(puzzleId, solution)
  solvePuzzle(puzzleId)
  isPuzzleSolved(puzzleId)
  serialize()
}

class KeyLockPuzzle {
  constructor(id, keyId, doorId)
  check(inventory)
  solve()
}

class CodePuzzle {
  constructor(id, solution, type)
  check(input)
  solve()
}

class HiddenObjectPuzzle {
  constructor(id, requiredObjects)
  addObject(objectId)
  check()
  solve()
}
```

**Interfaces**:

```typescript
interface Puzzle {
  id: string;
  type: 'key_lock' | 'code' | 'hidden_object' | 'sequence';
  solved: boolean;
  solution: any;
  check(input: any): boolean;
  solve(): void;
}

interface PuzzleState {
  id: string;
  type: string;
  solved: boolean;
  progress: any;
}
```

### 5. Audio System

**Purpose**: Manage all game audio including ambient, effects, and spatial sound

**Key Classes**:

```javascript
class AudioManager {
  constructor()
  async init()
  playAmbient(trackId, loop = true)
  playEffect(effectId, position = null)
  playJumpScare(scareId)
  setMasterVolume(volume)
  setEffectsVolume(volume)
  setAmbientVolume(volume)
  pauseAll()
  resumeAll()
  update(listenerPosition)
}

class SpatialAudio {
  constructor(audioContext)
  createPositionalSound(buffer, position)
  updateListenerPosition(position, rotation)
}
```

**Interfaces**:

```typescript
interface AudioSettings {
  masterVolume: number;
  effectsVolume: number;
  ambientVolume: number;
  enabled: boolean;
}

interface Sound {
  id: string;
  buffer: AudioBuffer;
  source: AudioBufferSourceNode;
  panner?: PannerNode;
  gainNode: GainNode;
}
```

### 6. Physics & Collision System

**Purpose**: Handle collision detection and physics responses

**Key Classes**:

```javascript
class CollisionSystem {
  constructor(scene)
  addCollider(object, type)
  removeCollider(object)
  checkCollision(object)
  raycast(origin, direction, maxDistance)
  update()
}

class BoundingBox {
  constructor(min, max)
  intersects(other)
  containsPoint(point)
  expand(amount)
}
```

**Interfaces**:

```typescript
interface Collider {
  object: THREE.Object3D;
  type: 'box' | 'sphere' | 'mesh';
  bounds: BoundingBox;
  isStatic: boolean;
}

interface CollisionResult {
  collided: boolean;
  object: THREE.Object3D;
  point: Vector3;
  normal: Vector3;
}
```

### 7. HUD System

**Purpose**: Display game information and UI elements

**Key Classes**:

```javascript
class HUDManager {
  constructor(container)
  showObjective(text)
  updateObjective(text)
  showNotification(message, type)
  showInventory()
  hideInventory()
  showPauseMenu()
  hidePauseMenu()
  showGameOver()
  showVictory(completionTime)
  updateInventoryCount(count)
}
```

### 8. Save/Load System

**Purpose**: Persist and restore game state

**Key Classes**:

```javascript
class SaveSystem {
  constructor(userId, gameEngine)
  async saveGame()
  async loadGame()
  async autoSave()
  startAutoSave(interval = 30000)
  stopAutoSave()
  serialize()
  deserialize(data)
}
```

**Interfaces**:

```typescript
interface SaveData {
  userId: string;
  levelId: string;
  timestamp: number;
  gameState: GameState;
  playerState: PlayerState;
  monsterState: MonsterState;
  puzzleStates: PuzzleState[];
  doorStates: DoorState[];
  inventoryState: InventoryState;
}
```

### 9. Integration Layer

**Purpose**: Connect game systems with existing website infrastructure

**Key Classes**:

```javascript
class GameIntegration {
  constructor(horrorAuth, horrorStorage)
  async initialize()
  async awardScarePoints(amount, source)
  async unlockAchievement(achievementId, data)
  async updateProfile(stats)
  async saveProgress(gameState)
  async loadProgress()
  getUserId()
  getUsername()
}
```

## Data Models

### Game State Model

```javascript
{
  userId: "user_123",
  levelId: "mansion_level_1",
  timestamp: 1234567890,
  gameState: {
    status: "playing",
    playTime: 450, // seconds
    startTime: 1234567440
  },
  playerState: {
    position: { x: 10, y: 0, z: 5 },
    rotation: { x: 0, y: 1.57, z: 0 },
    health: 100,
    inventory: [
      { id: "key_001", type: "key", name: "Rusty Key", icon: "🔑" },
      { id: "flashlight", type: "flashlight", name: "Flashlight", icon: "🔦" }
    ],
    flashlightActive: false
  },
  monsterState: {
    position: { x: 50, y: 0, z: 30 },
    rotation: { x: 0, y: 0, z: 0 },
    currentState: "patrol",
    currentWaypoint: 2,
    detectionRange: 15,
    chaseSpeed: 7,
    patrolSpeed: 3
  },
  puzzleStates: [
    { id: "puzzle_door_001", type: "key_lock", solved: false, progress: null },
    { id: "puzzle_safe_001", type: "code", solved: false, progress: null },
    { id: "puzzle_hidden_001", type: "hidden_object", solved: false, progress: { found: 2, required: 5 } }
  ],
  doorStates: [
    { id: "door_001", locked: true, keyId: "key_001" },
    { id: "door_002", locked: false, keyId: null },
    { id: "exit_door", locked: true, requiresPuzzles: ["puzzle_door_001", "puzzle_safe_001"] }
  ]
}
```

### Level Configuration Model

```javascript
{
  id: "mansion_level_1",
  name: "The Haunted Mansion",
  description: "Escape from the cursed mansion before the entity finds you",
  environment: {
    modelPath: "/assets/models/mansion.glb",
    ambientLight: 0.2,
    fogColor: 0x000000,
    fogDensity: 0.05
  },
  player: {
    spawnPoint: { x: 0, y: 0, z: 0 },
    spawnRotation: { x: 0, y: 0, z: 0 }
  },
  monster: {
    spawnPoint: { x: 50, y: 0, z: 30 },
    waypoints: [
      { position: { x: 50, y: 0, z: 30 }, waitTime: 3 },
      { position: { x: 30, y: 0, z: 30 }, waitTime: 2 },
      { position: { x: 30, y: 0, z: 10 }, waitTime: 3 }
    ],
    detectionRange: 15,
    patrolSpeed: 3,
    chaseSpeed: 7
  },
  puzzles: [
    {
      id: "puzzle_door_001",
      type: "key_lock",
      keyId: "key_001",
      doorId: "door_001",
      keyLocation: { x: 15, y: 1, z: 8 }
    },
    {
      id: "puzzle_safe_001",
      type: "code",
      solution: "1408",
      location: { x: 25, y: 1.5, z: 15 },
      hint: "The year the hotel opened"
    }
  ],
  items: [
    { id: "key_001", type: "key", position: { x: 15, y: 1, z: 8 } },
    { id: "flashlight", type: "flashlight", position: { x: 2, y: 1, z: 2 } },
    { id: "note_001", type: "note", position: { x: 20, y: 1, z: 12 }, content: "The code is the year..." }
  ],
  doors: [
    { id: "door_001", position: { x: 10, y: 0, z: 10 }, locked: true, keyId: "key_001" },
    { id: "exit_door", position: { x: 60, y: 0, z: 40 }, locked: true, requiresPuzzles: ["puzzle_door_001", "puzzle_safe_001"] }
  ],
  lights: [
    { type: "point", position: { x: 10, y: 3, z: 10 }, intensity: 0.5, flicker: true },
    { type: "point", position: { x: 30, y: 3, z: 20 }, intensity: 0.3, flicker: false }
  ],
  audio: {
    ambient: ["wind_howling", "creaking_wood", "distant_whispers"],
    jumpScares: [
      { id: "scare_001", trigger: { x: 15, y: 0, z: 15 }, radius: 2 }
    ]
  }
}
```

### User Profile Extension (MongoDB)

```javascript
{
  // Existing user fields...
  gameProgress: {
    escapeRoom: {
      gamesPlayed: 0,
      gamesCompleted: 0,
      deaths: 0,
      bestTime: null,
      currentSave: {
        levelId: "mansion_level_1",
        saveData: { /* GameState */ },
        lastSaved: Date
      },
      achievements: [
        { id: "first_escape", unlockedAt: Date },
        { id: "ghost_achievement", unlockedAt: Date }
      ],
      statistics: {
        totalPlayTime: 0,
        puzzlesSolved: 0,
        itemsCollected: 0,
        timesDetected: 0
      }
    }
  }
}
```

### Achievement Definitions

```javascript
const ESCAPE_ROOM_ACHIEVEMENTS = {
  first_escape: {
    id: 'first_escape',
    name: 'First Escape',
    description: 'Successfully escape the mansion for the first time',
    icon: '🏃',
    category: 'survivor',
    rarity: 'common',
    points: 100
  },
  ghost: {
    id: 'ghost',
    name: 'Ghost',
    description: 'Escape without being detected by the monster',
    icon: '👻',
    category: 'survivor',
    rarity: 'rare',
    points: 250
  },
  collector: {
    id: 'collector',
    name: 'Collector',
    description: 'Collect all items in a level',
    icon: '🎒',
    category: 'collector',
    rarity: 'uncommon',
    points: 150
  },
  speed_runner: {
    id: 'speed_runner',
    name: 'Speed Runner',
    description: 'Complete the game in under 10 minutes',
    icon: '⚡',
    category: 'special',
    rarity: 'epic',
    points: 300
  },
  puzzle_master: {
    id: 'puzzle_master',
    name: 'Puzzle Master',
    description: 'Solve all puzzles in a single playthrough',
    icon: '🧩',
    category: 'scholar',
    rarity: 'uncommon',
    points: 200
  }
};
```



## Error Handling

### Error Categories

1. **Asset Loading Errors**
   - Missing model files
   - Corrupted textures
   - Invalid audio files
   - Network failures during asset fetch

2. **Runtime Errors**
   - WebGL context loss
   - Out of memory errors
   - Physics calculation errors
   - State synchronization errors

3. **Database Errors**
   - Save operation failures
   - Load operation failures
   - Connection timeouts
   - Data corruption

4. **Integration Errors**
   - Authentication failures
   - Achievement system errors
   - Profile update failures

### Error Handling Strategies

**Asset Loading**:
```javascript
class AssetLoader {
  async loadAsset(path, type) {
    const maxRetries = 3;
    let attempt = 0;
    
    while (attempt < maxRetries) {
      try {
        const asset = await this.fetch(path, type);
        return asset;
      } catch (error) {
        attempt++;
        if (attempt >= maxRetries) {
          console.error(`Failed to load ${path} after ${maxRetries} attempts`);
          return this.getPlaceholder(type);
        }
        await this.delay(1000 * attempt); // Exponential backoff
      }
    }
  }
  
  getPlaceholder(type) {
    // Return placeholder assets for graceful degradation
    switch (type) {
      case 'model': return this.defaultCube;
      case 'texture': return this.defaultTexture;
      case 'audio': return this.silentAudio;
    }
  }
}
```

**Save System Error Handling**:
```javascript
class SaveSystem {
  async saveGame() {
    const maxRetries = 3;
    let attempt = 0;
    
    while (attempt < maxRetries) {
      try {
        const saveData = this.serialize();
        await this.backend.saveGameState(this.userId, saveData);
        this.lastSaveTime = Date.now();
        return { success: true };
      } catch (error) {
        attempt++;
        console.error(`Save attempt ${attempt} failed:`, error);
        
        if (attempt >= maxRetries) {
          // Store locally as backup
          localStorage.setItem(`game_backup_${this.userId}`, JSON.stringify(saveData));
          this.showError('Failed to save to server. Progress saved locally.');
          return { success: false, error };
        }
        
        await this.delay(2000 * attempt);
      }
    }
  }
}
```

**WebGL Context Loss**:
```javascript
class HorrorEscapeGame {
  setupContextLossHandling() {
    this.renderer.domElement.addEventListener('webglcontextlost', (event) => {
      event.preventDefault();
      this.pause();
      this.saveGame(); // Emergency save
      this.showError('Graphics context lost. Attempting to recover...');
    });
    
    this.renderer.domElement.addEventListener('webglcontextrestored', () => {
      this.reloadAssets();
      this.resume();
      this.showMessage('Graphics context restored.');
    });
  }
}
```

**Crash Recovery**:
```javascript
class CrashRecovery {
  constructor(game) {
    this.game = game;
    this.setupErrorHandlers();
  }
  
  setupErrorHandlers() {
    window.addEventListener('error', (event) => {
      console.error('Uncaught error:', event.error);
      this.handleCrash(event.error);
    });
    
    window.addEventListener('unhandledrejection', (event) => {
      console.error('Unhandled promise rejection:', event.reason);
      this.handleCrash(event.reason);
    });
  }
  
  async handleCrash(error) {
    try {
      // Attempt emergency save
      await this.game.saveGame();
      
      // Log error to backend for debugging
      await this.logError(error);
      
      // Show user-friendly error message
      this.showCrashScreen(error);
    } catch (e) {
      console.error('Crash handler failed:', e);
    }
  }
  
  showCrashScreen(error) {
    const crashScreen = document.createElement('div');
    crashScreen.className = 'crash-screen';
    crashScreen.innerHTML = `
      <h2>Something went wrong</h2>
      <p>The game encountered an error and needs to restart.</p>
      <p>Your progress has been saved.</p>
      <button onclick="location.reload()">Restart Game</button>
      <button onclick="location.href='/Game.html'">Return to Games</button>
    `;
    document.body.appendChild(crashScreen);
  }
}
```

### Error Logging

All errors are logged to the backend for monitoring and debugging:

```javascript
class ErrorLogger {
  async logError(error, context = {}) {
    const errorData = {
      message: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString(),
      userId: this.userId,
      gameState: this.getCurrentGameState(),
      browser: navigator.userAgent,
      context
    };
    
    try {
      await fetch('/api/game/log-error', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(errorData)
      });
    } catch (e) {
      console.error('Failed to log error to backend:', e);
    }
  }
}
```

## Testing Strategy

### Dual Testing Approach

The game will use both unit testing and property-based testing to ensure comprehensive coverage:

**Unit Tests**: Focus on specific examples, edge cases, and integration points
- Specific puzzle solutions
- UI interactions
- Error conditions
- Integration with existing systems

**Property Tests**: Verify universal properties across all inputs
- Movement in any direction
- Collision with any object
- Serialization of any game state
- Puzzle validation for any input

### Testing Frameworks

- **Unit Testing**: Jest or Vitest
- **Property-Based Testing**: fast-check (JavaScript property testing library)
- **E2E Testing**: Playwright for full game flow testing
- **Performance Testing**: Custom benchmarks for FPS and load times

### Property-Based Testing Configuration

Each property test will:
- Run minimum 100 iterations to ensure comprehensive input coverage
- Reference the corresponding design document property
- Use the tag format: `Feature: horror-escape-room-game, Property {number}: {property_text}`

Example property test structure:

```javascript
import fc from 'fast-check';

describe('Feature: horror-escape-room-game', () => {
  test('Property 1: Player movement in any direction', () => {
    fc.assert(
      fc.property(
        fc.record({
          x: fc.float({ min: -100, max: 100 }),
          y: fc.float({ min: -100, max: 100 }),
          z: fc.float({ min: -100, max: 100 }),
          direction: fc.float({ min: 0, max: 2 * Math.PI })
        }),
        (input) => {
          const player = new Player(scene, input);
          const initialPos = player.getPosition();
          player.move('forward', 5, 1); // 5 units/sec for 1 second
          const newPos = player.getPosition();
          
          // Player should have moved 5 units in the direction
          const distance = initialPos.distanceTo(newPos);
          expect(distance).toBeCloseTo(5, 1);
        }
      ),
      { numRuns: 100 }
    );
  });
});
```

### Test Coverage Goals

- **Unit Test Coverage**: 80%+ code coverage
- **Property Test Coverage**: All correctness properties implemented
- **Integration Test Coverage**: All system integration points tested
- **E2E Test Coverage**: Complete game flow from start to escape

### Testing Environments

1. **Local Development**: Fast feedback during development
2. **CI/CD Pipeline**: Automated testing on every commit
3. **Staging**: Full integration testing with backend
4. **Production Monitoring**: Error tracking and performance monitoring



## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property Reflection

After analyzing all acceptance criteria, I identified several areas of redundancy:

1. **Movement Properties (2.1-2.4)**: All four directional movement tests (W/A/S/D) can be combined into a single property about movement in any direction
2. **Item Collection (3.1-3.3)**: These three properties about collecting items can be combined into one comprehensive property
3. **Key-Lock Puzzles (6.1-6.3)**: These can be combined into a single property about key-door matching
4. **Save/Load Properties (17.1-17.4, 18.2-18.5)**: Multiple save/load properties can be consolidated into the round-trip property (29.5)
5. **Point Awards (20.1-20.3)**: These specific point awards can be combined into a general property about point awarding

The following properties represent the unique, non-redundant correctness requirements:

### Property 1: Player Movement Direction Invariance

*For any* player position, camera direction, and movement key (W/A/S/D), pressing the key should move the player in the correct direction relative to the camera at a consistent speed of 5 units per second.

**Validates: Requirements 2.1, 2.2, 2.3, 2.4, 2.7**

### Property 2: Camera Rotation Proportionality

*For any* mouse movement delta, the camera should rotate proportionally to the input, maintaining smooth and predictable camera control.

**Validates: Requirements 2.5**

### Property 3: Collision Prevention

*For any* solid object or wall in the environment, the player character should never be able to pass through it, maintaining the physical integrity of the game world.

**Validates: Requirements 2.6, 31.1, 31.5**

### Property 4: Item Collection Completeness

*For any* collectible item, when the player collides with it, the item should be added to inventory, removed from the scene, and a notification should be displayed.

**Validates: Requirements 3.1, 3.2, 3.3**

### Property 5: Item Type Preservation

*For any* item collected (key, flashlight, note, or tool), its type and properties should be preserved correctly in the inventory system.

**Validates: Requirements 3.4**

### Property 6: Inventory Display Completeness

*For any* inventory state, opening the inventory should display all collected items with their icons.

**Validates: Requirements 3.5**

### Property 7: Inventory Capacity Constraint

*For any* sequence of item collection attempts, the inventory should never exceed 20 items.

**Validates: Requirements 3.6**

### Property 8: Compatible Item Usage

*For any* compatible item-object pair, using the item on the object should apply the intended effect.

**Validates: Requirements 4.1**

### Property 9: Key-Door Matching

*For any* key and door, using the key on the door should unlock it if and only if their identifiers match, otherwise displaying an error message.

**Validates: Requirements 4.2, 4.3, 6.2, 6.3**

### Property 10: Consumable Item Removal

*For any* consumable item, successful use should remove it from the inventory.

**Validates: Requirements 4.4**

### Property 11: Item Usage Idempotence

*For any* item-object interaction, using an item then collecting it again should restore the original inventory state (round-trip property).

**Validates: Requirements 4.5**

### Property 12: Flashlight Toggle

*For any* flashlight state (on or off), pressing the F key when the flashlight is in inventory should toggle its state and play a click sound.

**Validates: Requirements 5.2, 5.5**

### Property 13: Flashlight Illumination

*For any* player position and rotation, when the flashlight is active, it should illuminate a cone-shaped area in front of the player with the specified range and angle.

**Validates: Requirements 5.3**

### Property 14: Key Identity Preservation

*For any* key collected, it should be stored in inventory with its unique identifier preserved.

**Validates: Requirements 6.1**

### Property 15: Door State Persistence

*For any* door that is unlocked, the unlocked state should be persisted to the save system.

**Validates: Requirements 6.4**

### Property 16: Code Puzzle Validation Determinism

*For any* code puzzle and input, the validation function should return true if and only if the input equals the solution, ensuring deterministic behavior.

**Validates: Requirements 7.2, 7.3, 7.4, 7.6**

### Property 17: Code Puzzle UI Display

*For any* code puzzle, interacting with it should display the code entry interface.

**Validates: Requirements 7.1**

### Property 18: Hidden Object Proximity Detection

*For any* hidden object, when the player is within 2 units, an interaction prompt should display, and within 5 units, a visual hint should appear.

**Validates: Requirements 8.1, 8.4**

### Property 19: Hidden Object Collection

*For any* hidden object, clicking on it should add it to the inventory.

**Validates: Requirements 8.2**

### Property 20: Hidden Object Puzzle Completion

*For any* hidden object puzzle, collecting all required objects should trigger the puzzle completion event.

**Validates: Requirements 8.3**

### Property 21: Monster Patrol Behavior

*For any* waypoint configuration, the monster in patrol state should move along the waypoints in sequence at 3 units per second, playing footstep sounds.

**Validates: Requirements 9.1, 9.2, 9.3, 9.4**

### Property 22: Monster Detection

*For any* player position, the monster should detect the player if and only if the player is within the detection range of 15 units.

**Validates: Requirements 9.5**

### Property 23: Monster Chase Behavior

*For any* player position within detection range, the monster should transition to chase state, move directly toward the player at 7 units per second, and play aggressive sounds.

**Validates: Requirements 10.1, 10.2, 10.3, 10.4**

### Property 24: Monster Chase Timeout

*For any* chase scenario, if the player exits the detection range for 5 seconds, the monster should return to patrol state.

**Validates: Requirements 10.5**

### Property 25: Monster Attack Trigger

*For any* collision between the monster and player, the attack behavior should trigger.

**Validates: Requirements 10.6**

### Property 26: Game Over State Transition

*For any* monster-player collision, the game state should transition to game_over, displaying the game over screen, playing a jump scare, and disabling player input.

**Validates: Requirements 11.1, 11.2, 11.3, 11.5**

### Property 27: Objective Updates

*For any* clue discovery event, the HUD objective should update with specific instructions.

**Validates: Requirements 16.2**

### Property 28: Escape Exit Unlock

*For any* set of required puzzles, when all are solved, the escape exit should unlock.

**Validates: Requirements 16.3**

### Property 29: Victory Condition

*For any* player collision with the unlocked escape exit, the game state should transition to escaped and display the victory screen with completion time.

**Validates: Requirements 16.4, 16.5**

### Property 30: Auto-Save Timing

*For any* active gameplay session, the save system should automatically save the game state every 30 seconds.

**Validates: Requirements 17.5**

### Property 31: Game State Round-Trip

*For any* valid game state, saving then loading should produce an equivalent game state (serialization round-trip property).

**Validates: Requirements 17.1, 17.2, 17.3, 17.4, 18.2, 18.3, 18.4, 18.5, 29.1, 29.2, 29.3, 29.4, 29.5**

### Property 32: Authentication Verification

*For any* game page load, the system should verify authentication and retrieve the user_id if authenticated.

**Validates: Requirements 19.1, 19.3**

### Property 33: Save-User Association

*For any* save operation, the saved game should be associated with the authenticated user_id.

**Validates: Requirements 19.4**

### Property 34: Username Display

*For any* authenticated user, the username should be displayed in the game HUD.

**Validates: Requirements 19.5**

### Property 35: Scare Points Award

*For any* point-earning event (escape, puzzle completion, collection), the appropriate number of scare points should be awarded, the database should update, and a notification should display.

**Validates: Requirements 20.1, 20.2, 20.3, 20.4, 20.5**

### Property 36: Achievement Unlock Conditions

*For any* achievement condition (stealth escape, full collection, speed run), when the condition is met, the achievement should unlock and a notification should display.

**Validates: Requirements 21.2, 21.3, 21.4, 21.5**

### Property 37: Level Configuration Round-Trip

*For any* valid level configuration, parsing then printing then parsing should produce an equivalent configuration object (configuration round-trip property).

**Validates: Requirements 30.1, 30.2, 30.4, 30.6**

### Property 38: Level Configuration Validation

*For any* level configuration, the validator should check for required fields and return descriptive errors for invalid configurations.

**Validates: Requirements 30.3, 30.4**

### Property 39: Collision Sliding Behavior

*For any* collision with a solid surface, the collision system should calculate the collision normal and slide the player along the surface rather than stopping completely.

**Validates: Requirements 31.4**

### Property 40: Spawn Point Initialization

*For any* spawn point configuration, after asset loading completes, the player should be initialized at the specified spawn point.

**Validates: Requirements 1.3**



## File Structure and Organization

```
horror-website/
├── Game.html                          # Main games page (existing)
├── escape-room.html                   # Escape room game page (new)
├── js/
│   ├── core/                          # Existing core systems
│   │   ├── auth.js
│   │   ├── storage.js
│   │   ├── achievements.js
│   │   ├── profile.js
│   │   └── utils.js
│   └── escape-room/                   # New game directory
│       ├── main.js                    # Game entry point
│       ├── engine/
│       │   ├── GameEngine.js          # Core game loop and state
│       │   ├── SceneManager.js        # Three.js scene management
│       │   ├── AssetLoader.js         # Asset loading and caching
│       │   └── StateManager.js        # Game state management
│       ├── player/
│       │   ├── Player.js              # Player character class
│       │   ├── PlayerController.js    # Input handling
│       │   ├── Inventory.js           # Inventory system
│       │   └── Camera.js              # Camera controller
│       ├── ai/
│       │   ├── Monster.js             # Monster entity
│       │   ├── AIStateMachine.js      # AI state management
│       │   └── Pathfinding.js         # Navigation and pathfinding
│       ├── puzzles/
│       │   ├── PuzzleManager.js       # Puzzle orchestration
│       │   ├── KeyLockPuzzle.js       # Key-door puzzles
│       │   ├── CodePuzzle.js          # Code entry puzzles
│       │   └── HiddenObjectPuzzle.js  # Hidden object puzzles
│       ├── audio/
│       │   ├── AudioManager.js        # Audio system
│       │   └── SpatialAudio.js        # 3D positional audio
│       ├── physics/
│       │   ├── CollisionSystem.js     # Collision detection
│       │   └── BoundingBox.js         # Collision primitives
│       ├── ui/
│       │   ├── HUDManager.js          # HUD overlay
│       │   ├── MainMenu.js            # Main menu UI
│       │   ├── PauseMenu.js           # Pause menu
│       │   ├── InventoryUI.js         # Inventory display
│       │   └── NotificationSystem.js  # Toast notifications
│       ├── integration/
│       │   ├── GameIntegration.js     # Website integration layer
│       │   └── SaveSystem.js          # Save/load functionality
│       └── utils/
│           ├── ErrorHandler.js        # Error handling
│           ├── CrashRecovery.js       # Crash recovery
│           └── ErrorLogger.js         # Error logging
├── css/
│   └── escape-room.css                # Game-specific styles
├── assets/
│   └── escape-room/                   # Game assets
│       ├── models/
│       │   ├── mansion.glb            # Main environment model
│       │   ├── monster.glb            # Monster model
│       │   ├── items/                 # Item models
│       │   └── props/                 # Environment props
│       ├── textures/
│       │   ├── walls/
│       │   ├── floors/
│       │   └── items/
│       ├── audio/
│       │   ├── ambient/
│       │   │   ├── wind_howling.mp3
│       │   │   ├── creaking_wood.mp3
│       │   │   └── distant_whispers.mp3
│       │   ├── effects/
│       │   │   ├── footsteps.mp3
│       │   │   ├── door_open.mp3
│       │   │   ├── item_pickup.mp3
│       │   │   └── flashlight_click.mp3
│       │   ├── monster/
│       │   │   ├── growl.mp3
│       │   │   ├── chase_music.mp3
│       │   │   └── attack.mp3
│       │   └── jumpscares/
│       │       ├── scare_01.mp3
│       │       └── scare_02.mp3
│       └── levels/
│           └── mansion_level_1.json   # Level configuration
├── backend/
│   ├── routes/
│   │   └── game.js                    # Game API endpoints (new)
│   └── models/
│       └── GameSave.js                # Game save model (new)
└── tests/
    └── escape-room/                   # Test directory
        ├── unit/
        │   ├── player.test.js
        │   ├── inventory.test.js
        │   ├── puzzles.test.js
        │   └── collision.test.js
        ├── properties/
        │   ├── movement.property.test.js
        │   ├── serialization.property.test.js
        │   ├── puzzles.property.test.js
        │   └── ai.property.test.js
        └── e2e/
            └── full-game.test.js
```

## Backend API Endpoints

### Game Save Endpoints

```javascript
// POST /api/game/save
// Save current game state
{
  userId: string,
  levelId: string,
  saveData: GameState
}

// GET /api/game/load/:userId
// Load most recent save for user
Response: {
  saveData: GameState,
  timestamp: Date
}

// GET /api/game/saves/:userId
// Get all saves for user
Response: {
  saves: Array<{
    id: string,
    levelId: string,
    timestamp: Date,
    completionPercentage: number
  }>
}

// DELETE /api/game/save/:saveId
// Delete a specific save
```

### Game Statistics Endpoints

```javascript
// POST /api/game/complete
// Record game completion
{
  userId: string,
  completionTime: number,
  deaths: number,
  puzzlesSolved: number,
  itemsCollected: number,
  detected: boolean
}

// GET /api/game/stats/:userId
// Get user game statistics
Response: {
  gamesPlayed: number,
  gamesCompleted: number,
  bestTime: number,
  totalDeaths: number,
  achievements: Array<Achievement>
}

// POST /api/game/log-error
// Log game errors for monitoring
{
  userId: string,
  error: ErrorData,
  gameState: GameState
}
```

## Performance Optimization Strategies

### Asset Optimization

1. **Model Optimization**
   - Use GLTF/GLB format for efficient loading
   - Implement LOD (Level of Detail) for distant objects
   - Compress textures using KTX2 format
   - Limit polygon count: <50k triangles for main environment

2. **Texture Optimization**
   - Use texture atlases to reduce draw calls
   - Implement mipmapping for distant textures
   - Compress textures (JPEG for color, PNG for alpha)
   - Maximum texture size: 2048x2048

3. **Audio Optimization**
   - Use MP3 format (compressed, widely supported)
   - Limit simultaneous audio sources to 8
   - Implement audio pooling for repeated sounds
   - Use Web Audio API for spatial audio

### Rendering Optimization

1. **Frustum Culling**
   - Only render objects visible to camera
   - Implement occlusion culling for indoor environments

2. **Draw Call Reduction**
   - Batch static geometry
   - Use instancing for repeated objects
   - Merge materials where possible

3. **Shadow Optimization**
   - Use shadow maps with appropriate resolution
   - Limit shadow-casting lights to 2-3
   - Implement shadow distance culling

4. **Post-Processing**
   - Minimize post-processing effects
   - Use efficient shaders
   - Implement quality settings (Low/Medium/High)

### Memory Management

1. **Asset Disposal**
   - Dispose of unused geometries and materials
   - Clear texture memory when switching levels
   - Implement asset garbage collection

2. **Object Pooling**
   - Pool frequently created/destroyed objects
   - Reuse particle systems
   - Pool audio sources

### Code Optimization

1. **Update Loop Optimization**
   - Use delta time for frame-independent movement
   - Throttle expensive calculations
   - Implement spatial partitioning for collision detection

2. **State Management**
   - Minimize state updates
   - Use dirty flags for conditional updates
   - Batch state changes

## Integration with Existing Systems

### Authentication Integration

```javascript
class GameIntegration {
  async initialize() {
    // Check authentication
    if (!horrorAuth.isAuthenticated()) {
      window.location.href = '/login.html?redirect=escape-room.html';
      return false;
    }
    
    this.user = horrorAuth.getCurrentUser();
    this.userId = this.user.userId;
    this.username = this.user.username;
    
    return true;
  }
}
```

### Achievement Integration

```javascript
class GameIntegration {
  async checkAchievements(gameState) {
    // First Escape
    if (gameState.status === 'escaped' && !this.hasAchievement('first_escape')) {
      await this.unlockAchievement('first_escape', {
        completionTime: gameState.completionTime
      });
    }
    
    // Ghost Achievement (no detection)
    if (gameState.status === 'escaped' && gameState.timesDetected === 0) {
      await this.unlockAchievement('ghost', {
        completionTime: gameState.completionTime
      });
    }
    
    // Collector Achievement
    if (gameState.itemsCollected === gameState.totalItems) {
      await this.unlockAchievement('collector', {
        itemCount: gameState.itemsCollected
      });
    }
    
    // Speed Runner Achievement
    if (gameState.status === 'escaped' && gameState.completionTime < 600) {
      await this.unlockAchievement('speed_runner', {
        completionTime: gameState.completionTime
      });
    }
  }
  
  async unlockAchievement(achievementId, data) {
    const achievement = ESCAPE_ROOM_ACHIEVEMENTS[achievementId];
    
    // Use existing achievement system
    await horrorAchievements.unlockAchievement(achievementId);
    
    // Award scare points
    await this.awardScarePoints(achievement.points, 'achievement');
  }
}
```

### Profile Integration

```javascript
class GameIntegration {
  async updateProfile(gameResult) {
    const updates = {
      'gameProgress.escapeRoom.gamesPlayed': 
        (this.user.gameProgress?.escapeRoom?.gamesPlayed || 0) + 1
    };
    
    if (gameResult.status === 'escaped') {
      updates['gameProgress.escapeRoom.gamesCompleted'] = 
        (this.user.gameProgress?.escapeRoom?.gamesCompleted || 0) + 1;
      
      // Update best time
      const currentBest = this.user.gameProgress?.escapeRoom?.bestTime;
      if (!currentBest || gameResult.completionTime < currentBest) {
        updates['gameProgress.escapeRoom.bestTime'] = gameResult.completionTime;
      }
    }
    
    if (gameResult.status === 'game_over') {
      updates['gameProgress.escapeRoom.deaths'] = 
        (this.user.gameProgress?.escapeRoom?.deaths || 0) + 1;
    }
    
    // Update statistics
    updates['gameProgress.escapeRoom.statistics.totalPlayTime'] = 
      (this.user.gameProgress?.escapeRoom?.statistics?.totalPlayTime || 0) + 
      gameResult.playTime;
    
    updates['gameProgress.escapeRoom.statistics.puzzlesSolved'] = 
      (this.user.gameProgress?.escapeRoom?.statistics?.puzzlesSolved || 0) + 
      gameResult.puzzlesSolved;
    
    // Send to backend
    await fetch('/api/profile/update', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('horror_auth_token')}`
      },
      body: JSON.stringify(updates)
    });
    
    // Update local user object
    horrorAuth.updateUser(updates);
  }
}
```

### Scare Points Integration

```javascript
class GameIntegration {
  async awardScarePoints(amount, source) {
    // Update backend
    await fetch('/api/profile/award-points', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('horror_auth_token')}`
      },
      body: JSON.stringify({
        userId: this.userId,
        amount,
        source: `escape_room_${source}`
      })
    });
    
    // Update local profile
    const currentPoints = this.user.scarePoints?.current || 0;
    horrorAuth.updateUser({
      'scarePoints.current': currentPoints + amount,
      'scarePoints.totalEarned': (this.user.scarePoints?.totalEarned || 0) + amount
    });
    
    // Show notification
    this.hudManager.showNotification(`+${amount} Scare Points`, 'points');
  }
}
```

## Deployment Considerations

### Build Process

1. **Asset Pipeline**
   - Compress and optimize all 3D models
   - Generate texture mipmaps
   - Compress audio files
   - Bundle and minify JavaScript

2. **Code Bundling**
   - Use Webpack or Vite for module bundling
   - Tree-shake unused code
   - Code splitting for lazy loading
   - Minify and uglify production code

3. **CDN Deployment**
   - Host large assets on CDN
   - Implement asset versioning
   - Use cache headers appropriately

### Browser Compatibility

- **Minimum Requirements**:
  - WebGL 2.0 support
  - Web Audio API support
  - ES6+ JavaScript support
  - Pointer Lock API support

- **Tested Browsers**:
  - Chrome 90+
  - Firefox 88+
  - Safari 14+
  - Edge 90+

### Performance Targets

- **Load Time**: < 5 seconds on 10 Mbps connection
- **Frame Rate**: 30+ FPS minimum, 60 FPS target
- **Memory Usage**: < 500 MB RAM
- **Asset Size**: < 50 MB total download

## Security Considerations

1. **Authentication**
   - All game API endpoints require authentication
   - JWT tokens validated on every request
   - Session timeout after 24 hours

2. **Data Validation**
   - Validate all save data on backend
   - Sanitize user inputs
   - Prevent save data tampering

3. **Rate Limiting**
   - Limit save operations to 1 per 5 seconds
   - Limit API requests to 100 per minute per user

4. **XSS Protection**
   - Sanitize all user-generated content
   - Use Content Security Policy headers
   - Escape HTML in notifications

## Future Enhancements

1. **Additional Levels**
   - Multiple mansion environments
   - Different monster types
   - New puzzle mechanics

2. **Multiplayer Mode**
   - Co-op escape room
   - Competitive speedrun mode
   - Shared leaderboards

3. **Customization**
   - Player character customization
   - Difficulty settings
   - Custom level editor

4. **Mobile Support**
   - Touch controls
   - Simplified graphics for mobile
   - Responsive UI for smaller screens

5. **VR Support**
   - WebXR integration
   - VR-specific controls
   - Enhanced immersion

