/**
 * AssetLoader.js
 * Asset loading system for the Horror Escape Room Game
 * 
 * Manages:
 * - Loading 3D models (GLTF/GLB format)
 * - Loading textures
 * - Loading audio files
 * - Loading level configuration JSON
 * - Progress tracking for loading indicators
 * - Error handling with retry logic and placeholder assets
 * - Asset caching to avoid reloading
 * 
 * Requirements: 1.1, 1.2, 1.4
 */

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export class AssetLoader {
  constructor() {
    // Three.js loaders
    this.gltfLoader = new GLTFLoader();
    this.textureLoader = new THREE.TextureLoader();
    
    // Asset cache to avoid reloading
    this.cache = {
      models: new Map(),
      textures: new Map(),
      audio: new Map(),
      levels: new Map()
    };
    
    // Loading progress tracking
    this.totalAssets = 0;
    this.loadedAssets = 0;
    this.failedAssets = [];
    
    // Configuration
    this.maxRetries = 3;
    this.retryDelay = 1000; // Base delay in ms (exponential backoff)
    
    // Placeholder assets
    this.placeholders = {
      model: null,
      texture: null,
      audio: null
    };
    
    this.initializePlaceholders();
  }

  /**
   * Initialize placeholder assets for graceful degradation
   */
  initializePlaceholders() {
    // Create a simple cube geometry as placeholder model
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const material = new THREE.MeshStandardMaterial({ color: 0xff00ff });
    this.placeholders.model = new THREE.Mesh(geometry, material);
    
    // Create a simple colored texture as placeholder
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    
    // Check if context is available (may be null in test environments)
    if (ctx) {
      ctx.fillStyle = '#ff00ff';
      ctx.fillRect(0, 0, 64, 64);
      this.placeholders.texture = new THREE.CanvasTexture(canvas);
    } else {
      // Fallback to a basic texture if canvas context is not available
      this.placeholders.texture = new THREE.Texture();
    }
    
    // Create silent audio buffer as placeholder
    // Will be created when audio context is available
    this.placeholders.audio = null;
  }

  /**
   * Create a silent audio buffer as placeholder
   * @param {AudioContext} audioContext - Web Audio API context
   * @returns {AudioBuffer} Silent audio buffer
   */
  createSilentAudioBuffer(audioContext) {
    if (!this.placeholders.audio && audioContext) {
      const sampleRate = audioContext.sampleRate;
      const buffer = audioContext.createBuffer(1, sampleRate * 0.1, sampleRate);
      this.placeholders.audio = buffer;
    }
    return this.placeholders.audio;
  }

  /**
   * Load a 3D model using GLTFLoader
   * @param {string} path - Path to the GLTF/GLB file
   * @returns {Promise<THREE.Group>} Loaded model
   */
  async loadModel(path) {
    // Check cache first
    if (this.cache.models.has(path)) {
      console.log(`Model loaded from cache: ${path}`);
      return this.cache.models.get(path).clone();
    }

    let attempt = 0;
    
    while (attempt < this.maxRetries) {
      try {
        console.log(`Loading model: ${path} (attempt ${attempt + 1}/${this.maxRetries})`);
        
        const gltf = await new Promise((resolve, reject) => {
          this.gltfLoader.load(
            path,
            (gltf) => resolve(gltf),
            (progress) => {
              // Progress callback
              if (progress.lengthComputable) {
                const percentComplete = (progress.loaded / progress.total) * 100;
                console.log(`Loading ${path}: ${percentComplete.toFixed(2)}%`);
              }
            },
            (error) => reject(error)
          );
        });
        
        // Cache the loaded model
        this.cache.models.set(path, gltf.scene);
        this.loadedAssets++;
        
        console.log(`Model loaded successfully: ${path}`);
        return gltf.scene.clone();
        
      } catch (error) {
        attempt++;
        console.error(`Failed to load model ${path} (attempt ${attempt}/${this.maxRetries}):`, error);
        
        if (attempt >= this.maxRetries) {
          this.failedAssets.push({ type: 'model', path, error: error.message });
          console.warn(`Using placeholder model for: ${path}`);
          return this.placeholders.model.clone();
        }
        
        // Exponential backoff
        await this.delay(this.retryDelay * attempt);
      }
    }
  }

  /**
   * Load a texture using TextureLoader
   * @param {string} path - Path to the texture file
   * @returns {Promise<THREE.Texture>} Loaded texture
   */
  async loadTexture(path) {
    // Check cache first
    if (this.cache.textures.has(path)) {
      console.log(`Texture loaded from cache: ${path}`);
      return this.cache.textures.get(path);
    }

    let attempt = 0;
    
    while (attempt < this.maxRetries) {
      try {
        console.log(`Loading texture: ${path} (attempt ${attempt + 1}/${this.maxRetries})`);
        
        const texture = await new Promise((resolve, reject) => {
          this.textureLoader.load(
            path,
            (texture) => resolve(texture),
            (progress) => {
              // Progress callback
              if (progress.lengthComputable) {
                const percentComplete = (progress.loaded / progress.total) * 100;
                console.log(`Loading ${path}: ${percentComplete.toFixed(2)}%`);
              }
            },
            (error) => reject(error)
          );
        });
        
        // Cache the loaded texture
        this.cache.textures.set(path, texture);
        this.loadedAssets++;
        
        console.log(`Texture loaded successfully: ${path}`);
        return texture;
        
      } catch (error) {
        attempt++;
        console.error(`Failed to load texture ${path} (attempt ${attempt}/${this.maxRetries}):`, error);
        
        if (attempt >= this.maxRetries) {
          this.failedAssets.push({ type: 'texture', path, error: error.message });
          console.warn(`Using placeholder texture for: ${path}`);
          return this.placeholders.texture;
        }
        
        // Exponential backoff
        await this.delay(this.retryDelay * attempt);
      }
    }
  }

  /**
   * Load an audio file
   * @param {string} path - Path to the audio file
   * @param {AudioContext} audioContext - Web Audio API context (optional, for decoding)
   * @returns {Promise<AudioBuffer|string>} Loaded audio buffer or path for Howler.js
   */
  async loadAudio(path, audioContext = null) {
    // Check cache first
    if (this.cache.audio.has(path)) {
      console.log(`Audio loaded from cache: ${path}`);
      return this.cache.audio.get(path);
    }

    let attempt = 0;
    
    while (attempt < this.maxRetries) {
      try {
        console.log(`Loading audio: ${path} (attempt ${attempt + 1}/${this.maxRetries})`);
        
        // Fetch the audio file
        const response = await fetch(path);
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        // If audioContext is provided, decode the audio
        if (audioContext) {
          const arrayBuffer = await response.arrayBuffer();
          const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
          
          // Cache the decoded audio buffer
          this.cache.audio.set(path, audioBuffer);
          this.loadedAssets++;
          
          console.log(`Audio loaded and decoded successfully: ${path}`);
          return audioBuffer;
        } else {
          // For Howler.js, just return the path after verifying it exists
          this.cache.audio.set(path, path);
          this.loadedAssets++;
          
          console.log(`Audio path verified successfully: ${path}`);
          return path;
        }
        
      } catch (error) {
        attempt++;
        console.error(`Failed to load audio ${path} (attempt ${attempt}/${this.maxRetries}):`, error);
        
        if (attempt >= this.maxRetries) {
          this.failedAssets.push({ type: 'audio', path, error: error.message });
          console.warn(`Using placeholder audio for: ${path}`);
          
          if (audioContext) {
            return this.createSilentAudioBuffer(audioContext);
          } else {
            return null;
          }
        }
        
        // Exponential backoff
        await this.delay(this.retryDelay * attempt);
      }
    }
  }

  /**
   * Load a level configuration JSON file
   * @param {string} levelId - Level identifier (e.g., "mansion_level_1")
   * @returns {Promise<Object>} Level configuration object
   */
  async loadLevel(levelId) {
    const path = `/assets/escape-room/levels/${levelId}.json`;
    
    // Check cache first
    if (this.cache.levels.has(levelId)) {
      console.log(`Level config loaded from cache: ${levelId}`);
      return JSON.parse(JSON.stringify(this.cache.levels.get(levelId))); // Deep clone
    }

    let attempt = 0;
    
    while (attempt < this.maxRetries) {
      try {
        console.log(`Loading level config: ${levelId} (attempt ${attempt + 1}/${this.maxRetries})`);
        
        const response = await fetch(path);
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const levelConfig = await response.json();
        
        // Validate level configuration
        this.validateLevelConfig(levelConfig);
        
        // Cache the level configuration
        this.cache.levels.set(levelId, levelConfig);
        this.loadedAssets++;
        
        console.log(`Level config loaded successfully: ${levelId}`);
        return JSON.parse(JSON.stringify(levelConfig)); // Return deep clone
        
      } catch (error) {
        attempt++;
        console.error(`Failed to load level config ${levelId} (attempt ${attempt}/${this.maxRetries}):`, error);
        
        if (attempt >= this.maxRetries) {
          this.failedAssets.push({ type: 'level', path: levelId, error: error.message });
          throw new Error(`Failed to load level configuration: ${levelId}`);
        }
        
        // Exponential backoff
        await this.delay(this.retryDelay * attempt);
      }
    }
  }

  /**
   * Validate level configuration structure
   * @param {Object} config - Level configuration object
   * @throws {Error} If configuration is invalid
   */
  validateLevelConfig(config) {
    const requiredFields = ['id', 'name', 'environment', 'player', 'monster'];
    
    for (const field of requiredFields) {
      if (!config[field]) {
        throw new Error(`Missing required field in level config: ${field}`);
      }
    }
    
    // Validate player spawn point
    if (!config.player.spawnPoint || 
        typeof config.player.spawnPoint.x !== 'number' ||
        typeof config.player.spawnPoint.y !== 'number' ||
        typeof config.player.spawnPoint.z !== 'number') {
      throw new Error('Invalid player spawn point in level config');
    }
    
    // Validate monster configuration
    if (!config.monster.spawnPoint || !config.monster.waypoints) {
      throw new Error('Invalid monster configuration in level config');
    }
    
    console.log('Level configuration validated successfully');
  }

  /**
   * Get loading progress as a percentage
   * @returns {number} Progress percentage (0-100)
   */
  getLoadProgress() {
    if (this.totalAssets === 0) {
      return 0;
    }
    
    return Math.round((this.loadedAssets / this.totalAssets) * 100);
  }

  /**
   * Set the total number of assets to load
   * @param {number} total - Total asset count
   */
  setTotalAssets(total) {
    this.totalAssets = total;
    this.loadedAssets = 0;
    this.failedAssets = [];
  }

  /**
   * Reset loading progress
   */
  resetProgress() {
    this.loadedAssets = 0;
    this.failedAssets = [];
  }

  /**
   * Get list of failed assets
   * @returns {Array} Array of failed asset objects
   */
  getFailedAssets() {
    return [...this.failedAssets];
  }

  /**
   * Check if any assets failed to load
   * @returns {boolean} True if there are failed assets
   */
  hasFailedAssets() {
    return this.failedAssets.length > 0;
  }

  /**
   * Clear the asset cache
   * @param {string} type - Optional type to clear ('models', 'textures', 'audio', 'levels')
   */
  clearCache(type = null) {
    if (type && this.cache[type]) {
      this.cache[type].clear();
      console.log(`Cleared ${type} cache`);
    } else if (!type) {
      this.cache.models.clear();
      this.cache.textures.clear();
      this.cache.audio.clear();
      this.cache.levels.clear();
      console.log('Cleared all asset caches');
    }
  }

  /**
   * Dispose of cached assets to free memory
   */
  dispose() {
    // Dispose of Three.js resources
    this.cache.models.forEach((model) => {
      model.traverse((child) => {
        if (child.geometry) {
          child.geometry.dispose();
        }
        if (child.material) {
          if (Array.isArray(child.material)) {
            child.material.forEach(material => material.dispose());
          } else {
            child.material.dispose();
          }
        }
      });
    });
    
    this.cache.textures.forEach((texture) => {
      texture.dispose();
    });
    
    // Dispose of placeholder assets
    if (this.placeholders.model) {
      this.placeholders.model.geometry.dispose();
      this.placeholders.model.material.dispose();
    }
    
    if (this.placeholders.texture) {
      this.placeholders.texture.dispose();
    }
    
    // Clear all caches
    this.clearCache();
    
    console.log('AssetLoader disposed');
  }

  /**
   * Utility function to delay execution
   * @param {number} ms - Milliseconds to delay
   * @returns {Promise} Promise that resolves after delay
   */
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
