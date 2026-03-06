/**
 * Unit tests for AssetLoader
 * Tests asset loading, caching, error handling, and retry logic
 * 
 * Requirements: 1.1, 1.2, 1.4
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AssetLoader } from '../../../js/escape-room/engine/AssetLoader.js';
import * as THREE from 'three';

describe('AssetLoader', () => {
  let assetLoader;

  beforeEach(() => {
    assetLoader = new AssetLoader();
  });

  describe('Initialization', () => {
    it('should initialize with empty caches', () => {
      expect(assetLoader.cache.models.size).toBe(0);
      expect(assetLoader.cache.textures.size).toBe(0);
      expect(assetLoader.cache.audio.size).toBe(0);
      expect(assetLoader.cache.levels.size).toBe(0);
    });

    it('should initialize with placeholder assets', () => {
      expect(assetLoader.placeholders.model).toBeDefined();
      expect(assetLoader.placeholders.texture).toBeDefined();
      expect(assetLoader.placeholders.model).toBeInstanceOf(THREE.Mesh);
      expect(assetLoader.placeholders.texture).toBeInstanceOf(THREE.Texture);
    });

    it('should set default retry configuration', () => {
      expect(assetLoader.maxRetries).toBe(3);
      expect(assetLoader.retryDelay).toBe(1000);
    });
  });

  describe('Progress Tracking', () => {
    it('should return 0 progress when no assets are set', () => {
      expect(assetLoader.getLoadProgress()).toBe(0);
    });

    it('should calculate progress correctly', () => {
      assetLoader.setTotalAssets(10);
      expect(assetLoader.getLoadProgress()).toBe(0);
      
      assetLoader.loadedAssets = 5;
      expect(assetLoader.getLoadProgress()).toBe(50);
      
      assetLoader.loadedAssets = 10;
      expect(assetLoader.getLoadProgress()).toBe(100);
    });

    it('should reset progress correctly', () => {
      assetLoader.setTotalAssets(10);
      assetLoader.loadedAssets = 5;
      assetLoader.failedAssets = [{ type: 'model', path: 'test.glb' }];
      
      assetLoader.resetProgress();
      
      expect(assetLoader.loadedAssets).toBe(0);
      expect(assetLoader.failedAssets.length).toBe(0);
    });
  });

  describe('Cache Management', () => {
    it('should cache loaded assets', () => {
      const mockModel = new THREE.Group();
      assetLoader.cache.models.set('test.glb', mockModel);
      
      expect(assetLoader.cache.models.has('test.glb')).toBe(true);
      expect(assetLoader.cache.models.get('test.glb')).toBe(mockModel);
    });

    it('should clear specific cache type', () => {
      assetLoader.cache.models.set('test.glb', new THREE.Group());
      assetLoader.cache.textures.set('test.png', new THREE.Texture());
      
      assetLoader.clearCache('models');
      
      expect(assetLoader.cache.models.size).toBe(0);
      expect(assetLoader.cache.textures.size).toBe(1);
    });

    it('should clear all caches', () => {
      assetLoader.cache.models.set('test.glb', new THREE.Group());
      assetLoader.cache.textures.set('test.png', new THREE.Texture());
      assetLoader.cache.audio.set('test.mp3', 'path');
      
      assetLoader.clearCache();
      
      expect(assetLoader.cache.models.size).toBe(0);
      expect(assetLoader.cache.textures.size).toBe(0);
      expect(assetLoader.cache.audio.size).toBe(0);
    });
  });

  describe('Level Configuration Validation', () => {
    it('should validate correct level configuration', () => {
      const validConfig = {
        id: 'test_level',
        name: 'Test Level',
        environment: { modelPath: '/test.glb' },
        player: {
          spawnPoint: { x: 0, y: 0, z: 0 }
        },
        monster: {
          spawnPoint: { x: 10, y: 0, z: 10 },
          waypoints: []
        }
      };
      
      expect(() => assetLoader.validateLevelConfig(validConfig)).not.toThrow();
    });

    it('should throw error for missing required fields', () => {
      const invalidConfig = {
        id: 'test_level',
        name: 'Test Level'
        // Missing environment, player, monster
      };
      
      expect(() => assetLoader.validateLevelConfig(invalidConfig)).toThrow('Missing required field');
    });

    it('should throw error for invalid player spawn point', () => {
      const invalidConfig = {
        id: 'test_level',
        name: 'Test Level',
        environment: { modelPath: '/test.glb' },
        player: {
          spawnPoint: { x: 0 } // Missing y and z
        },
        monster: {
          spawnPoint: { x: 10, y: 0, z: 10 },
          waypoints: []
        }
      };
      
      expect(() => assetLoader.validateLevelConfig(invalidConfig)).toThrow('Invalid player spawn point');
    });

    it('should throw error for invalid monster configuration', () => {
      const invalidConfig = {
        id: 'test_level',
        name: 'Test Level',
        environment: { modelPath: '/test.glb' },
        player: {
          spawnPoint: { x: 0, y: 0, z: 0 }
        },
        monster: {
          spawnPoint: { x: 10, y: 0, z: 10 }
          // Missing waypoints
        }
      };
      
      expect(() => assetLoader.validateLevelConfig(invalidConfig)).toThrow('Invalid monster configuration');
    });
  });

  describe('Failed Assets Tracking', () => {
    it('should track failed assets', () => {
      assetLoader.failedAssets.push({
        type: 'model',
        path: 'test.glb',
        error: 'Not found'
      });
      
      expect(assetLoader.hasFailedAssets()).toBe(true);
      expect(assetLoader.getFailedAssets().length).toBe(1);
      expect(assetLoader.getFailedAssets()[0].type).toBe('model');
    });

    it('should return empty array when no failed assets', () => {
      expect(assetLoader.hasFailedAssets()).toBe(false);
      expect(assetLoader.getFailedAssets().length).toBe(0);
    });
  });

  describe('Placeholder Assets', () => {
    it('should provide placeholder model', () => {
      const placeholder = assetLoader.placeholders.model;
      expect(placeholder).toBeInstanceOf(THREE.Mesh);
      expect(placeholder.geometry).toBeInstanceOf(THREE.BoxGeometry);
    });

    it('should provide placeholder texture', () => {
      const placeholder = assetLoader.placeholders.texture;
      expect(placeholder).toBeInstanceOf(THREE.Texture);
    });

    it('should create silent audio buffer when audio context is provided', () => {
      // Mock AudioContext
      const mockAudioContext = {
        sampleRate: 44100,
        createBuffer: vi.fn((channels, length, sampleRate) => {
          return { channels, length, sampleRate };
        })
      };
      
      const buffer = assetLoader.createSilentAudioBuffer(mockAudioContext);
      
      expect(buffer).toBeDefined();
      expect(mockAudioContext.createBuffer).toHaveBeenCalled();
    });
  });

  describe('Utility Functions', () => {
    it('should delay execution', async () => {
      const startTime = Date.now();
      await assetLoader.delay(100);
      const endTime = Date.now();
      
      expect(endTime - startTime).toBeGreaterThanOrEqual(100);
    });
  });

  describe('Disposal', () => {
    it('should dispose of all resources', () => {
      // Add some cached assets
      const mockModel = new THREE.Mesh(
        new THREE.BoxGeometry(),
        new THREE.MeshBasicMaterial()
      );
      assetLoader.cache.models.set('test.glb', mockModel);
      
      const mockTexture = new THREE.Texture();
      assetLoader.cache.textures.set('test.png', mockTexture);
      
      // Spy on dispose methods
      const geometryDisposeSpy = vi.spyOn(mockModel.geometry, 'dispose');
      const materialDisposeSpy = vi.spyOn(mockModel.material, 'dispose');
      const textureDisposeSpy = vi.spyOn(mockTexture, 'dispose');
      
      assetLoader.dispose();
      
      expect(geometryDisposeSpy).toHaveBeenCalled();
      expect(materialDisposeSpy).toHaveBeenCalled();
      expect(textureDisposeSpy).toHaveBeenCalled();
      expect(assetLoader.cache.models.size).toBe(0);
      expect(assetLoader.cache.textures.size).toBe(0);
    });
  });
});
