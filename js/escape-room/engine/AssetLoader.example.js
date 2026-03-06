/**
 * AssetLoader Usage Examples
 * 
 * This file demonstrates how to use the AssetLoader class
 * to load various game assets with proper error handling.
 */

import { AssetLoader } from './AssetLoader.js';

// Example 1: Basic initialization
async function basicUsage() {
  const assetLoader = new AssetLoader();
  
  // Set total assets for progress tracking
  assetLoader.setTotalAssets(5);
  
  try {
    // Load a 3D model
    const model = await assetLoader.loadModel('/assets/escape-room/models/mansion.glb');
    console.log('Model loaded:', model);
    
    // Load a texture
    const texture = await assetLoader.loadTexture('/assets/escape-room/textures/wall.jpg');
    console.log('Texture loaded:', texture);
    
    // Load audio (for Howler.js)
    const audioPath = await assetLoader.loadAudio('/assets/escape-room/audio/ambient/wind.mp3');
    console.log('Audio path:', audioPath);
    
    // Load level configuration
    const levelConfig = await assetLoader.loadLevel('mansion_level_1');
    console.log('Level config:', levelConfig);
    
    // Check progress
    console.log('Loading progress:', assetLoader.getLoadProgress() + '%');
    
  } catch (error) {
    console.error('Failed to load assets:', error);
  }
}

// Example 2: Loading with progress tracking
async function loadWithProgress() {
  const assetLoader = new AssetLoader();
  
  const assets = [
    { type: 'model', path: '/assets/escape-room/models/mansion.glb' },
    { type: 'model', path: '/assets/escape-room/models/monster.glb' },
    { type: 'texture', path: '/assets/escape-room/textures/floor.jpg' },
    { type: 'audio', path: '/assets/escape-room/audio/ambient/creaking.mp3' },
    { type: 'level', path: 'mansion_level_1' }
  ];
  
  assetLoader.setTotalAssets(assets.length);
  
  // Update progress indicator
  const updateProgress = () => {
    const progress = assetLoader.getLoadProgress();
    console.log(`Loading: ${progress}%`);
    // Update UI progress bar here
  };
  
  const loadedAssets = {};
  
  for (const asset of assets) {
    try {
      switch (asset.type) {
        case 'model':
          loadedAssets[asset.path] = await assetLoader.loadModel(asset.path);
          break;
        case 'texture':
          loadedAssets[asset.path] = await assetLoader.loadTexture(asset.path);
          break;
        case 'audio':
          loadedAssets[asset.path] = await assetLoader.loadAudio(asset.path);
          break;
        case 'level':
          loadedAssets[asset.path] = await assetLoader.loadLevel(asset.path);
          break;
      }
      updateProgress();
    } catch (error) {
      console.error(`Failed to load ${asset.path}:`, error);
    }
  }
  
  // Check for failed assets
  if (assetLoader.hasFailedAssets()) {
    console.warn('Some assets failed to load:', assetLoader.getFailedAssets());
  }
  
  return loadedAssets;
}

// Example 3: Using cached assets
async function useCaching() {
  const assetLoader = new AssetLoader();
  
  // First load - fetches from server
  const model1 = await assetLoader.loadModel('/assets/escape-room/models/key.glb');
  console.log('First load - from server');
  
  // Second load - returns from cache (instant)
  const model2 = await assetLoader.loadModel('/assets/escape-room/models/key.glb');
  console.log('Second load - from cache');
  
  // Both are clones, so they can be modified independently
  model1.position.set(1, 0, 0);
  model2.position.set(2, 0, 0);
}

// Example 4: Loading audio with Web Audio API
async function loadAudioWithContext() {
  const assetLoader = new AssetLoader();
  const audioContext = new (window.AudioContext || window.webkitAudioContext)();
  
  try {
    // Load and decode audio
    const audioBuffer = await assetLoader.loadAudio(
      '/assets/escape-room/audio/effects/footstep.mp3',
      audioContext
    );
    
    // Use the audio buffer with Web Audio API
    const source = audioContext.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(audioContext.destination);
    source.start();
    
  } catch (error) {
    console.error('Failed to load audio:', error);
  }
}

// Example 5: Error handling and retry logic
async function handleErrors() {
  const assetLoader = new AssetLoader();
  
  try {
    // This will retry 3 times with exponential backoff
    const model = await assetLoader.loadModel('/assets/escape-room/models/nonexistent.glb');
    
    // If all retries fail, a placeholder model is returned
    console.log('Received placeholder model:', model);
    
  } catch (error) {
    // Level loading throws error instead of returning placeholder
    console.error('Critical asset failed to load:', error);
  }
  
  // Check which assets failed
  const failedAssets = assetLoader.getFailedAssets();
  failedAssets.forEach(asset => {
    console.log(`Failed: ${asset.type} - ${asset.path} - ${asset.error}`);
  });
}

// Example 6: Cleanup and disposal
async function cleanupExample() {
  const assetLoader = new AssetLoader();
  
  // Load some assets
  await assetLoader.loadModel('/assets/escape-room/models/door.glb');
  await assetLoader.loadTexture('/assets/escape-room/textures/wood.jpg');
  
  // Clear specific cache
  assetLoader.clearCache('models');
  
  // Or clear all caches
  assetLoader.clearCache();
  
  // Dispose of all resources when done
  assetLoader.dispose();
}

// Example 7: Integration with game engine
async function gameEngineIntegration(gameEngine) {
  const assetLoader = new AssetLoader();
  
  try {
    // Load level configuration
    const levelConfig = await assetLoader.loadLevel('mansion_level_1');
    
    // Load environment model
    const environment = await assetLoader.loadModel(levelConfig.environment.modelPath);
    gameEngine.scene.add(environment);
    
    // Load all items
    for (const item of levelConfig.items) {
      const itemModel = await assetLoader.loadModel(`/assets/escape-room/models/items/${item.type}.glb`);
      itemModel.position.set(item.position.x, item.position.y, item.position.z);
      gameEngine.scene.add(itemModel);
    }
    
    // Load monster model
    const monsterModel = await assetLoader.loadModel('/assets/escape-room/models/monster.glb');
    monsterModel.position.set(
      levelConfig.monster.spawnPoint.x,
      levelConfig.monster.spawnPoint.y,
      levelConfig.monster.spawnPoint.z
    );
    gameEngine.scene.add(monsterModel);
    
    console.log('All assets loaded successfully');
    
  } catch (error) {
    console.error('Failed to load game assets:', error);
    throw error;
  }
}

// Export examples for documentation
export {
  basicUsage,
  loadWithProgress,
  useCaching,
  loadAudioWithContext,
  handleErrors,
  cleanupExample,
  gameEngineIntegration
};
