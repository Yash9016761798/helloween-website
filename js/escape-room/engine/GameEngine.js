/**
 * GameEngine.js
 * Core game engine for the Horror Escape Room Game
 * 
 * Manages:
 * - Three.js renderer, scene, and camera setup
 * - Game loop with requestAnimationFrame
 * - Delta time calculation for frame-independent updates
 * - Game state control (init, start, pause, resume, stop)
 * 
 * Requirements: 1.1, 1.5
 */

import * as THREE from 'three';

export class HorrorEscapeGame {
  constructor(config = {}) {
    // Configuration
    this.config = {
      containerId: config.containerId || 'game-container',
      fov: config.fov || 75,
      near: config.near || 0.1,
      far: config.far || 1000,
      antialias: config.antialias !== undefined ? config.antialias : true,
      targetFPS: config.targetFPS || 30,
      ...config
    };

    // Core Three.js components
    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.container = null;

    // Game loop state
    this.isRunning = false;
    this.isPaused = false;
    this.animationFrameId = null;
    
    // Time tracking for delta time calculation
    this.lastFrameTime = 0;
    this.deltaTime = 0;
    this.elapsedTime = 0;
    
    // FPS tracking
    this.frameCount = 0;
    this.fpsUpdateTime = 0;
    this.currentFPS = 0;

    // Subsystems (to be initialized by external code)
    this.subsystems = [];
  }

  /**
   * Initialize the game engine
   * Sets up Three.js renderer, scene, camera, and event listeners
   * @returns {Promise<boolean>} Success status
   */
  async init() {
    try {
      // Get container element
      this.container = document.getElementById(this.config.containerId);
      if (!this.container) {
        throw new Error(`Container element with id "${this.config.containerId}" not found`);
      }

      // Initialize Three.js renderer
      this.renderer = new THREE.WebGLRenderer({
        antialias: this.config.antialias,
        alpha: false
      });
      
      this.renderer.setPixelRatio(window.devicePixelRatio);
      this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      
      // Append renderer to container
      this.container.appendChild(this.renderer.domElement);

      // Create scene
      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0x000000);
      this.scene.fog = new THREE.FogExp2(0x000000, 0.05);

      // Create camera
      const aspect = this.container.clientWidth / this.container.clientHeight;
      this.camera = new THREE.PerspectiveCamera(
        this.config.fov,
        aspect,
        this.config.near,
        this.config.far
      );
      this.camera.position.set(0, 1.7, 0); // Eye level height

      // Set up window resize handler
      this.handleResize = this.handleResize.bind(this);
      window.addEventListener('resize', this.handleResize);

      // Set up WebGL context loss handlers
      this.setupContextLossHandling();

      console.log('GameEngine initialized successfully');
      return true;
    } catch (error) {
      console.error('Failed to initialize GameEngine:', error);
      throw error;
    }
  }

  /**
   * Set up WebGL context loss and restoration handlers
   */
  setupContextLossHandling() {
    this.renderer.domElement.addEventListener('webglcontextlost', (event) => {
      event.preventDefault();
      console.warn('WebGL context lost');
      this.pause();
    });

    this.renderer.domElement.addEventListener('webglcontextrestored', () => {
      console.log('WebGL context restored');
      // Context restoration would require reloading assets
      // This is handled by the error recovery system
    });
  }

  /**
   * Handle window resize events
   */
  handleResize() {
    if (!this.container || !this.camera || !this.renderer) return;

    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(width, height);
  }

  /**
   * Register a subsystem to be updated each frame
   * @param {Object} subsystem - Object with update(deltaTime) method
   */
  registerSubsystem(subsystem) {
    if (subsystem && typeof subsystem.update === 'function') {
      this.subsystems.push(subsystem);
    }
  }

  /**
   * Start the game loop
   */
  start() {
    if (this.isRunning) {
      console.warn('Game is already running');
      return;
    }

    this.isRunning = true;
    this.isPaused = false;
    this.lastFrameTime = performance.now();
    
    console.log('Game started');
    this.gameLoop();
  }

  /**
   * Pause the game
   */
  pause() {
    if (!this.isRunning || this.isPaused) {
      console.warn('Game is not running or already paused');
      return;
    }

    this.isPaused = true;
    console.log('Game paused');
  }

  /**
   * Resume the game from pause
   */
  resume() {
    if (!this.isRunning || !this.isPaused) {
      console.warn('Game is not paused');
      return;
    }

    this.isPaused = false;
    this.lastFrameTime = performance.now(); // Reset time to avoid large delta
    console.log('Game resumed');
  }

  /**
   * Stop the game loop
   */
  stop() {
    if (!this.isRunning) {
      console.warn('Game is not running');
      return;
    }

    this.isRunning = false;
    this.isPaused = false;
    
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }

    console.log('Game stopped');
  }

  /**
   * Main game loop
   * Uses requestAnimationFrame for smooth rendering
   */
  gameLoop() {
    if (!this.isRunning) return;

    // Request next frame
    this.animationFrameId = requestAnimationFrame(() => this.gameLoop());

    // Calculate delta time
    const currentTime = performance.now();
    this.deltaTime = (currentTime - this.lastFrameTime) / 1000; // Convert to seconds
    this.lastFrameTime = currentTime;

    // Cap delta time to prevent large jumps (e.g., when tab is inactive)
    if (this.deltaTime > 0.1) {
      this.deltaTime = 0.1;
    }

    // Update FPS counter
    this.updateFPS(currentTime);

    // Skip update if paused, but continue rendering
    if (!this.isPaused) {
      this.elapsedTime += this.deltaTime;
      this.update(this.deltaTime);
    }

    this.render();
  }

  /**
   * Update FPS counter
   * @param {number} currentTime - Current timestamp
   */
  updateFPS(currentTime) {
    this.frameCount++;
    
    if (currentTime >= this.fpsUpdateTime + 1000) {
      this.currentFPS = Math.round((this.frameCount * 1000) / (currentTime - this.fpsUpdateTime));
      this.frameCount = 0;
      this.fpsUpdateTime = currentTime;
      
      // Log warning if FPS drops below target
      if (this.currentFPS < this.config.targetFPS) {
        console.warn(`FPS below target: ${this.currentFPS} / ${this.config.targetFPS}`);
      }
    }
  }

  /**
   * Update game state
   * Called every frame with delta time for frame-independent updates
   * @param {number} deltaTime - Time elapsed since last frame (in seconds)
   */
  update(deltaTime) {
    // Update all registered subsystems
    for (const subsystem of this.subsystems) {
      try {
        subsystem.update(deltaTime);
      } catch (error) {
        console.error('Error updating subsystem:', error);
      }
    }
  }

  /**
   * Render the scene
   * Called every frame
   */
  render() {
    if (!this.renderer || !this.scene || !this.camera) return;
    
    try {
      this.renderer.render(this.scene, this.camera);
    } catch (error) {
      console.error('Error rendering scene:', error);
    }
  }

  /**
   * Get current FPS
   * @returns {number} Current frames per second
   */
  getFPS() {
    return this.currentFPS;
  }

  /**
   * Get delta time
   * @returns {number} Time elapsed since last frame (in seconds)
   */
  getDeltaTime() {
    return this.deltaTime;
  }

  /**
   * Get elapsed time since game started
   * @returns {number} Total elapsed time (in seconds)
   */
  getElapsedTime() {
    return this.elapsedTime;
  }

  /**
   * Check if game is running
   * @returns {boolean}
   */
  getIsRunning() {
    return this.isRunning;
  }

  /**
   * Check if game is paused
   * @returns {boolean}
   */
  getIsPaused() {
    return this.isPaused;
  }

  /**
   * Clean up resources
   */
  dispose() {
    // Stop game loop
    this.stop();

    // Remove event listeners
    window.removeEventListener('resize', this.handleResize);

    // Dispose of Three.js resources
    if (this.renderer) {
      this.renderer.dispose();
      if (this.renderer.domElement && this.renderer.domElement.parentNode) {
        this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
      }
    }

    // Clear references
    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.container = null;
    this.subsystems = [];

    console.log('GameEngine disposed');
  }
}
