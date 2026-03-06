# Implementation Plan: Horror Escape Room Game

## Overview

This implementation plan breaks down the horror escape room game into discrete, actionable coding tasks. The game is built with JavaScript and Three.js, integrating with the existing horror website's authentication, achievement, and profile systems. Tasks are organized to build incrementally, with early validation through testing and checkpoints.

## Tasks

- [x] 1. Project setup and build configuration
  - Create escape-room.html page with canvas container and HUD overlay
  - Set up directory structure (js/escape-room/ with subdirectories)
  - Configure build tools (Webpack or Vite) for bundling Three.js and game modules
  - Install dependencies (Three.js, Howler.js for audio, fast-check for property testing)
  - Create main.js entry point that initializes the game
  - _Requirements: 1.1, 1.2_

- [ ]* 1.1 Write property test for project initialization
  - **Property 40: Spawn point initialization**
  - **Validates: Requirements 1.3**

- [-] 2. Game engine core implementation
  - [x] 2.1 Create GameEngine.js with game loop and state management
    - Implement HorrorEscapeGame class with init(), start(), pause(), resume(), stop() methods
    - Implement update(deltaTime) and render() methods for game loop
    - Set up Three.js renderer, scene, and camera
    - Implement delta time calculation for frame-independent updates
    - _Requirements: 1.1, 1.5_

  - [x] 2.2 Create SceneManager.js for Three.js scene management
    - Implement createScene() with lighting, fog, and environment setup
    - Implement loadLevel(levelConfig) to parse and instantiate level objects
    - Implement addObject(), removeObject(), getObjectById() for scene management
    - _Requirements: 1.1, 30.1, 30.2_

  - [x] 2.3 Create AssetLoader.js for loading 3D models, textures, and audio
    - Implement async loadModel(path) using GLTFLoader
    - Implement async loadTexture(path) using TextureLoader
    - Implement async loadAudio(path) for audio file loading
    - Implement async loadLevel(levelId) to fetch level configuration JSON
    - Implement getLoadProgress() for loading indicator
    - Add error handling with retry logic and placeholder assets
    - _Requirements: 1.1, 1.2, 1.4_

  - [ ] 2.4 Create StateManager.js for game state tracking
    - Implement state management for game status (loading, playing, paused, game_over, escaped)
    - Implement getState(), setState(), and state transition validation
    - _Requirements: 11.1, 16.4_

  - [ ]* 2.5 Write unit tests for game engine core
    - Test game loop timing and delta time calculation
    - Test state transitions (playing → paused → playing)
    - Test asset loading error handling and retry logic
    - _Requirements: 1.1, 1.4, 1.5_

- [ ] 3. Player system implementation
  - [ ] 3.1 Create Player.js character class
    - Implement Player class with position, rotation, health properties
    - Implement move(direction, speed) for movement in any direction
    - Implement rotate(deltaX, deltaY) for camera rotation
    - Implement getPosition(), getRotation(), serialize() methods
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.7_

  - [ ]* 3.2 Write property test for player movement
    - **Property 1: Player movement direction invariance**
    - **Validates: Requirements 2.1, 2.2, 2.3, 2.4, 2.7**

  - [ ]* 3.3 Write property test for camera rotation
    - **Property 2: Camera rotation proportionality**
    - **Validates: Requirements 2.5**

  - [ ] 3.4 Create PlayerController.js for input handling
    - Implement keyboard event handlers for W/A/S/D movement
    - Implement mouse event handlers for camera rotation
    - Implement pointer lock API integration for FPS controls
    - Implement update(deltaTime) to process input and update player
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

  - [ ] 3.5 Create Inventory.js system
    - Implement Inventory class with addItem(), removeItem(), hasItem(), getItem() methods
    - Implement maximum capacity of 20 items
    - Implement isFull() check and serialize() for save system
    - Support item types: key, flashlight, note, tool
    - _Requirements: 3.1, 3.4, 3.6_

  - [ ]* 3.6 Write property tests for inventory system
    - **Property 4: Item collection completeness**
    - **Property 5: Item type preservation**
    - **Property 7: Inventory capacity constraint**
    - **Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.6**

  - [ ] 3.7 Implement item interaction system
    - Implement interact(object) method on Player class
    - Implement collectItem(item) to add items to inventory and remove from scene
    - Implement useItem(itemId, target) for item-object interactions
    - _Requirements: 3.1, 3.2, 3.3, 4.1, 4.2, 4.3, 4.4_

  - [ ]* 3.8 Write property tests for item usage
    - **Property 8: Compatible item usage**
    - **Property 9: Key-door matching**
    - **Property 10: Consumable item removal**
    - **Property 11: Item usage idempotence**
    - **Validates: Requirements 4.1, 4.2, 4.3, 4.4, 4.5, 6.2, 6.3**

- [ ] 4. Checkpoint - Ensure player system tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 5. Physics and collision system
  - [ ] 5.1 Create CollisionSystem.js for collision detection
    - Implement addCollider(), removeCollider() for managing collidable objects
    - Implement checkCollision(object) using bounding box intersection
    - Implement raycast(origin, direction, maxDistance) for interaction detection
    - Implement collision response with sliding behavior along surfaces
    - _Requirements: 2.6, 31.1, 31.4, 31.5_

  - [ ] 5.2 Create BoundingBox.js for collision primitives
    - Implement BoundingBox class with min/max vectors
    - Implement intersects(other) for box-box collision
    - Implement containsPoint(point) for point-in-box tests
    - _Requirements: 31.1, 31.5_

  - [ ]* 5.3 Write property tests for collision system
    - **Property 3: Collision prevention**
    - **Property 39: Collision sliding behavior**
    - **Validates: Requirements 2.6, 31.1, 31.4, 31.5**

- [ ] 6. Monster AI system implementation
  - [ ] 6.1 Create Monster.js entity class
    - Implement Monster class with position, rotation, state properties
    - Implement update(deltaTime, playerPosition) for AI updates
    - Implement setState(state) for state transitions
    - Implement patrol(), chase(target), attack(target) behaviors
    - Implement canSeePlayer(playerPosition) for detection logic
    - Implement getPosition(), serialize() methods
    - _Requirements: 9.1, 9.2, 9.3, 9.5, 10.1, 10.2, 10.6, 11.1_

  - [ ] 6.2 Create AIStateMachine.js for state management
    - Implement state machine with patrol, chase, attack states
    - Implement transitionTo(newState) with state validation
    - Implement update(deltaTime) to execute current state behavior
    - _Requirements: 9.1, 10.1, 10.5_

  - [ ] 6.3 Create Pathfinding.js for navigation
    - Implement waypoint-based pathfinding
    - Implement findPath(start, end) for basic pathfinding
    - Implement getNextWaypoint(currentPos, targetPos) for navigation
    - _Requirements: 9.1, 9.3_

  - [ ]* 6.4 Write property tests for monster AI
    - **Property 21: Monster patrol behavior**
    - **Property 22: Monster detection**
    - **Property 23: Monster chase behavior**
    - **Property 24: Monster chase timeout**
    - **Property 25: Monster attack trigger**
    - **Validates: Requirements 9.1, 9.2, 9.3, 9.4, 9.5, 10.1, 10.2, 10.3, 10.4, 10.5, 10.6**

- [ ] 7. Puzzle system implementation
  - [ ] 7.1 Create PuzzleManager.js for puzzle orchestration
    - Implement registerPuzzle(puzzle) to add puzzles to the system
    - Implement checkPuzzle(puzzleId, solution) for validation
    - Implement solvePuzzle(puzzleId) to mark puzzles as solved
    - Implement isPuzzleSolved(puzzleId) for state queries
    - Implement serialize() for save system
    - _Requirements: 6.1, 7.1, 8.1_

  - [ ] 7.2 Create KeyLockPuzzle.js for key-door puzzles
    - Implement KeyLockPuzzle class with id, keyId, doorId properties
    - Implement check(inventory) to validate key possession
    - Implement solve() to unlock door and remove key
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

  - [ ]* 7.3 Write property tests for key-lock puzzles
    - **Property 9: Key-door matching**
    - **Property 14: Key identity preservation**
    - **Property 15: Door state persistence**
    - **Validates: Requirements 6.1, 6.2, 6.3, 6.4**

  - [ ] 7.4 Create CodePuzzle.js for code entry puzzles
    - Implement CodePuzzle class with id, solution, type properties
    - Implement check(input) to validate code against solution
    - Support 4-digit numeric and 6-character text codes
    - Implement solve() to trigger puzzle completion
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6_

  - [ ]* 7.5 Write property tests for code puzzles
    - **Property 16: Code puzzle validation determinism**
    - **Property 17: Code puzzle UI display**
    - **Validates: Requirements 7.1, 7.2, 7.3, 7.4, 7.6**

  - [ ] 7.6 Create HiddenObjectPuzzle.js for hidden object puzzles
    - Implement HiddenObjectPuzzle class with id, requiredObjects properties
    - Implement addObject(objectId) to track collected objects
    - Implement check() to validate if all objects are collected
    - Implement solve() to trigger puzzle completion
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_

  - [ ]* 7.7 Write property tests for hidden object puzzles
    - **Property 18: Hidden object proximity detection**
    - **Property 19: Hidden object collection**
    - **Property 20: Hidden object puzzle completion**
    - **Validates: Requirements 8.1, 8.2, 8.3, 8.4**

- [ ] 8. Checkpoint - Ensure puzzle system tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 9. Audio system implementation
  - [ ] 9.1 Create AudioManager.js for audio orchestration
    - Implement async init() to set up Web Audio API context
    - Implement playAmbient(trackId, loop) for background audio
    - Implement playEffect(effectId, position) for sound effects
    - Implement playJumpScare(scareId) for jump scare audio
    - Implement setMasterVolume(), setEffectsVolume(), setAmbientVolume()
    - Implement pauseAll(), resumeAll() for game pause functionality
    - _Requirements: 12.1, 12.2, 12.4, 12.5, 13.1, 13.5, 14.1, 14.2_

  - [ ] 9.2 Create SpatialAudio.js for 3D positional audio
    - Implement createPositionalSound(buffer, position) using PannerNode
    - Implement updateListenerPosition(position, rotation) for player-relative audio
    - Configure distance model and rolloff for realistic audio falloff
    - _Requirements: 9.4, 10.4, 12.3, 15.1_

  - [ ] 9.3 Implement flashlight system
    - Add flashlight toggle logic to PlayerController (F key)
    - Create SpotLight in Three.js for flashlight beam (15 unit range, 45° cone)
    - Implement flashlight on/off state with click sound effect
    - Update flashlight position and direction each frame to follow player
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

  - [ ]* 9.4 Write property tests for flashlight
    - **Property 12: Flashlight toggle**
    - **Property 13: Flashlight illumination**
    - **Validates: Requirements 5.2, 5.3, 5.5**

  - [ ]* 9.5 Write unit tests for audio system
    - Test ambient audio playback and volume control
    - Test spatial audio positioning and falloff
    - Test jump scare audio triggering
    - Test audio pause/resume functionality
    - _Requirements: 12.1, 12.2, 12.4, 13.1_

- [ ] 10. HUD and UI system implementation
  - [ ] 10.1 Create HUDManager.js for UI overlay
    - Implement showObjective(text), updateObjective(text) for objective display
    - Implement showNotification(message, type) for toast notifications
    - Implement showInventory(), hideInventory() for inventory UI
    - Implement showPauseMenu(), hidePauseMenu() for pause screen
    - Implement showGameOver() for game over screen
    - Implement showVictory(completionTime) for victory screen
    - Implement updateInventoryCount(count) for inventory counter
    - _Requirements: 3.3, 3.5, 3.7, 4.3, 11.2, 11.4, 16.2, 16.5_

  - [ ]* 10.2 Write property tests for HUD
    - **Property 6: Inventory display completeness**
    - **Property 27: Objective updates**
    - **Validates: Requirements 3.5, 16.2**

  - [ ] 10.3 Create InventoryUI.js for inventory display
    - Implement grid-based inventory display with item icons
    - Implement item selection and usage interface
    - Implement drag-and-drop or click-to-use interaction
    - _Requirements: 3.5, 4.1_

  - [ ] 10.4 Create PauseMenu.js for pause screen
    - Implement pause menu with Resume, Save, Settings, Quit options
    - Implement settings panel for audio volume controls
    - Implement quit confirmation dialog
    - _Requirements: 12.4_

  - [ ] 10.5 Create NotificationSystem.js for toast messages
    - Implement notification queue with auto-dismiss after 3 seconds
    - Support notification types: info, success, warning, error
    - Implement fade-in/fade-out animations
    - _Requirements: 3.3, 4.3, 20.5, 21.5_

- [ ] 11. Game state and progression implementation
  - [ ] 11.1 Implement game over logic
    - Add game over state transition on monster collision
    - Implement showGameOver() with restart and menu options
    - Implement jump scare effect on game over
    - Disable player input when game over
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5_

  - [ ]* 11.2 Write property test for game over
    - **Property 26: Game over state transition**
    - **Validates: Requirements 11.1, 11.2, 11.3, 11.5**

  - [ ] 11.3 Implement escape and victory logic
    - Implement escape exit unlock when all required puzzles are solved
    - Implement victory state transition on escape exit collision
    - Implement showVictory(completionTime) with stats display
    - Calculate and display completion time, puzzles solved, items collected
    - _Requirements: 16.3, 16.4, 16.5_

  - [ ]* 11.4 Write property tests for victory conditions
    - **Property 28: Escape exit unlock**
    - **Property 29: Victory condition**
    - **Validates: Requirements 16.3, 16.4, 16.5**

- [ ] 12. Checkpoint - Ensure game state tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 13. Save/load system implementation
  - [ ] 13.1 Create SaveSystem.js for game persistence
    - Implement serialize() to convert game state to JSON
    - Implement deserialize(data) to restore game state from JSON
    - Implement async saveGame() to send save data to backend API
    - Implement async loadGame() to fetch save data from backend API
    - Implement startAutoSave(interval) with 30-second auto-save
    - Implement stopAutoSave() to disable auto-save
    - Add error handling with local storage backup on save failure
    - _Requirements: 17.1, 17.2, 17.3, 17.4, 17.5, 18.1, 18.2, 18.3, 18.4, 18.5_

  - [ ]* 13.2 Write property tests for save/load system
    - **Property 30: Auto-save timing**
    - **Property 31: Game state round-trip**
    - **Validates: Requirements 17.1, 17.2, 17.3, 17.4, 17.5, 18.2, 18.3, 18.4, 18.5, 29.1, 29.2, 29.3, 29.4, 29.5**

- [ ] 14. Integration with existing website systems
  - [ ] 14.1 Create GameIntegration.js for website integration
    - Implement async initialize() to check authentication via horrorAuth
    - Implement getUserId(), getUsername() to retrieve user info
    - Implement async awardScarePoints(amount, source) to award points
    - Implement async unlockAchievement(achievementId, data) to unlock achievements
    - Implement async updateProfile(stats) to update user profile
    - Implement async saveProgress(gameState) to save to backend
    - Implement async loadProgress() to load from backend
    - Add redirect to login page if not authenticated
    - _Requirements: 19.1, 19.2, 19.3, 19.4, 19.5, 20.1, 20.2, 20.3, 20.4, 20.5, 21.1, 21.2, 21.3, 21.4, 21.5_

  - [ ]* 14.2 Write property tests for integration layer
    - **Property 32: Authentication verification**
    - **Property 33: Save-user association**
    - **Property 34: Username display**
    - **Property 35: Scare points award**
    - **Property 36: Achievement unlock conditions**
    - **Validates: Requirements 19.1, 19.3, 19.4, 19.5, 20.1, 20.2, 20.3, 20.4, 20.5, 21.2, 21.3, 21.4, 21.5**

  - [ ] 14.3 Define escape room achievements
    - Create ESCAPE_ROOM_ACHIEVEMENTS constant with achievement definitions
    - Define achievements: first_escape, ghost, collector, speed_runner, puzzle_master
    - Include achievement metadata: id, name, description, icon, category, rarity, points
    - _Requirements: 21.1, 21.2, 21.3, 21.4, 21.5_

  - [ ] 14.4 Implement achievement checking logic
    - Implement checkAchievements(gameState) to evaluate achievement conditions
    - Check first_escape on first game completion
    - Check ghost achievement if timesDetected === 0
    - Check collector achievement if all items collected
    - Check speed_runner achievement if completion time < 600 seconds
    - Check puzzle_master achievement if all puzzles solved
    - _Requirements: 21.2, 21.3, 21.4, 21.5_

- [ ] 15. Backend API implementation
  - [ ] 15.1 Create backend/routes/game.js for game endpoints
    - Implement POST /api/game/save to save game state
    - Implement GET /api/game/load/:userId to load most recent save
    - Implement GET /api/game/saves/:userId to list all saves
    - Implement DELETE /api/game/save/:saveId to delete a save
    - Implement POST /api/game/complete to record game completion
    - Implement GET /api/game/stats/:userId to get user statistics
    - Implement POST /api/game/log-error to log game errors
    - Add authentication middleware to all endpoints
    - _Requirements: 17.1, 17.2, 18.1, 18.2, 19.4, 20.4, 21.1_

  - [ ] 15.2 Create backend/models/GameSave.js for save data model
    - Define MongoDB schema for game saves
    - Include fields: userId, levelId, timestamp, saveData
    - Add indexes on userId and timestamp for efficient queries
    - _Requirements: 17.1, 17.2, 18.1, 18.2_

  - [ ] 15.3 Update backend/models/User.js for game progress
    - Add gameProgress.escapeRoom field to User schema
    - Include fields: gamesPlayed, gamesCompleted, deaths, bestTime, currentSave, achievements, statistics
    - _Requirements: 19.4, 20.4, 21.1_

  - [ ]* 15.4 Write unit tests for backend API
    - Test save/load endpoints with authentication
    - Test game completion recording
    - Test statistics retrieval
    - Test error logging
    - _Requirements: 17.1, 17.2, 18.1, 18.2_

- [ ] 16. Checkpoint - Ensure integration tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 17. Level configuration and asset creation
  - [ ] 17.1 Create level configuration system
    - Create assets/escape-room/levels/ directory
    - Create mansion_level_1.json with level configuration
    - Define spawn points for player and monster
    - Define waypoints for monster patrol
    - Define puzzle configurations (key-lock, code, hidden object)
    - Define item locations and properties
    - Define door configurations with lock requirements
    - Define lighting and audio configurations
    - _Requirements: 30.1, 30.2, 30.4, 30.5, 30.6, 1.3_

  - [ ]* 17.2 Write property tests for level configuration
    - **Property 37: Level configuration round-trip**
    - **Property 38: Level configuration validation**
    - **Validates: Requirements 30.1, 30.2, 30.3, 30.4, 30.6**

  - [ ] 17.3 Create placeholder 3D assets
    - Create simple box geometry for mansion environment (or use existing GLB)
    - Create simple monster model (or use placeholder geometry)
    - Create item models (keys, flashlight, notes, tools)
    - Create door models with open/closed states
    - _Requirements: 1.1, 1.4_

  - [ ] 17.4 Prepare audio assets
    - Add ambient audio files (wind_howling.mp3, creaking_wood.mp3, distant_whispers.mp3)
    - Add effect audio files (footsteps.mp3, door_open.mp3, item_pickup.mp3, flashlight_click.mp3)
    - Add monster audio files (growl.mp3, chase_music.mp3, attack.mp3)
    - Add jump scare audio files (scare_01.mp3, scare_02.mp3)
    - _Requirements: 9.4, 10.4, 12.1, 13.1, 14.1_

- [ ] 18. Error handling and crash recovery
  - [ ] 18.1 Create ErrorHandler.js for error management
    - Implement error categorization (asset loading, runtime, database, integration)
    - Implement error logging to console and backend
    - Implement user-friendly error messages
    - _Requirements: 1.4_

  - [ ] 18.2 Create CrashRecovery.js for crash handling
    - Implement global error and unhandledrejection event listeners
    - Implement emergency save on crash
    - Implement crash screen with restart and return options
    - _Requirements: 1.4_

  - [ ] 18.3 Create ErrorLogger.js for backend error logging
    - Implement async logError(error, context) to send errors to backend
    - Include error message, stack trace, timestamp, userId, gameState, browser info
    - _Requirements: 1.4_

  - [ ] 18.4 Implement WebGL context loss handling
    - Add webglcontextlost event listener to pause and save game
    - Add webglcontextrestored event listener to reload assets and resume
    - _Requirements: 1.5_

- [ ] 19. Performance optimization
  - [ ] 19.1 Implement asset optimization
    - Configure GLTF/GLB compression for models
    - Implement texture compression and mipmapping
    - Implement audio file compression (MP3 format)
    - Add asset caching with cache headers
    - _Requirements: 1.1, 1.5, 32.1, 32.2_

  - [ ] 19.2 Implement rendering optimization
    - Implement frustum culling to skip off-screen objects
    - Implement object pooling for frequently created/destroyed objects
    - Batch static geometry to reduce draw calls
    - Optimize shadow rendering (limit shadow-casting lights to 2-3)
    - _Requirements: 1.5, 32.3_

  - [ ] 19.3 Implement update loop optimization
    - Use spatial partitioning for collision detection (grid or octree)
    - Throttle expensive calculations (AI pathfinding, distance checks)
    - Implement dirty flags for conditional updates
    - _Requirements: 1.5, 31.2, 31.3_

  - [ ]* 19.4 Write performance tests
    - Test frame rate maintains 30+ FPS with full scene
    - Test memory usage stays under 500 MB
    - Test load time under 5 seconds on 10 Mbps connection
    - _Requirements: 1.1, 1.5, 32.1, 32.2, 32.3_

- [ ] 20. Styling and visual polish
  - [ ] 20.1 Create css/escape-room.css for game styling
    - Style game container with full-screen canvas
    - Style HUD overlay with semi-transparent panels
    - Style inventory UI with grid layout and item icons
    - Style pause menu with centered modal
    - Style notifications with toast animations
    - Style game over and victory screens
    - _Requirements: 3.5, 11.2, 16.5_

  - [ ] 20.2 Implement lighting and atmosphere
    - Configure ambient lighting at 0.2 intensity
    - Add point lights with flickering effect
    - Configure fog with density 0.05 for atmosphere
    - Implement flashlight with volumetric effect (optional)
    - _Requirements: 5.3, 30.5_

  - [ ] 20.3 Implement visual effects
    - Add jump scare visual effects (flash, monster face overlay)
    - Add item collection particle effects
    - Add door opening animations
    - Add monster detection visual cue (red vignette)
    - _Requirements: 13.2, 13.3_

- [ ] 21. Testing and quality assurance
  - [ ]* 21.1 Write integration tests
    - Test full game flow: start → explore → collect items → solve puzzles → escape
    - Test game over flow: start → detected → caught → game over
    - Test save/load flow: start → play → save → reload → continue
    - Test authentication flow: unauthenticated → redirect → login → return to game
    - _Requirements: 1.1, 11.1, 16.4, 17.1, 19.1_

  - [ ]* 21.2 Write end-to-end tests with Playwright
    - Test complete game playthrough from login to victory
    - Test achievement unlocking
    - Test scare points awarding
    - Test profile updates
    - _Requirements: 19.1, 20.1, 21.1_

  - [ ] 21.3 Manual testing checklist
    - Test on Chrome, Firefox, Safari, Edge
    - Test with different screen resolutions
    - Test audio on different devices
    - Test performance on lower-end hardware
    - Test all puzzle types
    - Test all achievement conditions
    - _Requirements: 1.5, 32.4_

- [ ] 22. Checkpoint - Final testing and validation
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 23. Documentation and deployment preparation
  - [ ] 23.1 Create game documentation
    - Document game controls (W/A/S/D, mouse, F for flashlight, Tab for inventory)
    - Document puzzle solutions for testing
    - Document achievement requirements
    - Document API endpoints for backend integration
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 5.2, 21.1_

  - [ ] 23.2 Create deployment configuration
    - Configure Webpack/Vite for production build
    - Set up asset minification and compression
    - Configure CDN paths for large assets
    - Set up environment variables for API endpoints
    - _Requirements: 32.1, 32.2_

  - [ ] 23.3 Update main Game.html page
    - Add "Horror Escape Room" card to games list
    - Add game thumbnail image
    - Add game description and difficulty rating
    - Link to escape-room.html
    - _Requirements: 1.1_

- [ ] 24. Final integration and wiring
  - [ ] 24.1 Wire all systems together in main.js
    - Initialize GameEngine with all subsystems
    - Connect PlayerController to Player and Camera
    - Connect Monster AI to Player position
    - Connect PuzzleManager to game progression
    - Connect AudioManager to game events
    - Connect HUDManager to game state
    - Connect SaveSystem to auto-save timer
    - Connect GameIntegration to authentication and achievements
    - _Requirements: 1.1, 1.2, 1.3_

  - [ ] 24.2 Implement game initialization flow
    - Check authentication and redirect if needed
    - Display loading screen with progress indicator
    - Load level configuration and assets
    - Initialize player at spawn point
    - Initialize monster with waypoints
    - Start game loop and audio
    - Display initial objective
    - _Requirements: 1.1, 1.2, 1.3, 16.1_

  - [ ] 24.3 Implement game event handlers
    - Connect item collection to inventory and notifications
    - Connect puzzle completion to door unlocking and objectives
    - Connect monster detection to audio and visual cues
    - Connect game over to save system and profile updates
    - Connect victory to achievements, scare points, and profile updates
    - _Requirements: 3.1, 3.2, 3.3, 6.4, 11.1, 16.4, 20.1, 21.1_

  - [ ]* 24.4 Write final integration tests
    - Test complete game initialization flow
    - Test all event handlers trigger correctly
    - Test all systems communicate properly
    - _Requirements: 1.1, 1.2, 1.3_

- [ ] 25. Final checkpoint - Complete system validation
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation throughout development
- Property tests validate universal correctness properties from the design document
- Unit tests validate specific examples and edge cases
- The implementation uses JavaScript with Three.js as specified in the design
- All game systems integrate with existing website infrastructure (auth, achievements, profile)
- Performance targets: 30+ FPS, <5s load time, <500MB memory
- Browser support: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
