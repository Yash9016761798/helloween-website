/**
 * Unit tests for GameEngine.js
 * Tests game loop timing, delta time calculation, and state transitions
 * 
 * Requirements: 1.1, 1.5
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { HorrorEscapeGame } from '../../../js/escape-room/engine/GameEngine.js';

describe('GameEngine', () => {
  let gameEngine;
  let container;

  beforeEach(() => {
    // Create a container element for the game
    container = document.createElement('div');
    container.id = 'test-game-container';
    container.style.width = '800px';
    container.style.height = '600px';
    document.body.appendChild(container);

    // Create game engine instance
    gameEngine = new HorrorEscapeGame({
      containerId: 'test-game-container',
      antialias: false // Disable for faster tests
    });
  });

  afterEach(() => {
    // Clean up
    if (gameEngine) {
      gameEngine.dispose();
    }
    if (container && container.parentNode) {
      container.parentNode.removeChild(container);
    }
  });

  describe('Initialization', () => {
    it('should initialize successfully with valid container', async () => {
      const result = await gameEngine.init();
      expect(result).toBe(true);
      expect(gameEngine.renderer).toBeTruthy();
      expect(gameEngine.scene).toBeTruthy();
      expect(gameEngine.camera).toBeTruthy();
    });

    it('should throw error with invalid container', async () => {
      const invalidEngine = new HorrorEscapeGame({
        containerId: 'non-existent-container'
      });
      
      await expect(invalidEngine.init()).rejects.toThrow();
    });

    it('should set up Three.js renderer with correct settings', async () => {
      await gameEngine.init();
      
      expect(gameEngine.renderer.shadowMap.enabled).toBe(true);
      expect(gameEngine.scene.background).toBeTruthy();
      expect(gameEngine.scene.fog).toBeTruthy();
    });

    it('should create camera with correct FOV and position', async () => {
      await gameEngine.init();
      
      expect(gameEngine.camera.fov).toBe(75);
      expect(gameEngine.camera.position.y).toBe(1.7); // Eye level
    });

    it('should append canvas to container', async () => {
      await gameEngine.init();
      
      const canvas = container.querySelector('canvas');
      expect(canvas).toBeTruthy();
    });
  });

  describe('Game Loop Control', () => {
    beforeEach(async () => {
      await gameEngine.init();
    });

    it('should start game loop', () => {
      gameEngine.start();
      
      expect(gameEngine.getIsRunning()).toBe(true);
      expect(gameEngine.getIsPaused()).toBe(false);
    });

    it('should not start if already running', () => {
      gameEngine.start();
      const consoleSpy = vi.spyOn(console, 'warn');
      
      gameEngine.start();
      
      expect(consoleSpy).toHaveBeenCalledWith('Game is already running');
      consoleSpy.mockRestore();
    });

    it('should pause game', () => {
      gameEngine.start();
      gameEngine.pause();
      
      expect(gameEngine.getIsRunning()).toBe(true);
      expect(gameEngine.getIsPaused()).toBe(true);
    });

    it('should resume game from pause', () => {
      gameEngine.start();
      gameEngine.pause();
      gameEngine.resume();
      
      expect(gameEngine.getIsRunning()).toBe(true);
      expect(gameEngine.getIsPaused()).toBe(false);
    });

    it('should stop game loop', () => {
      gameEngine.start();
      gameEngine.stop();
      
      expect(gameEngine.getIsRunning()).toBe(false);
      expect(gameEngine.getIsPaused()).toBe(false);
    });

    it('should handle pause when not running', () => {
      const consoleSpy = vi.spyOn(console, 'warn');
      
      gameEngine.pause();
      
      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });

    it('should handle resume when not paused', () => {
      gameEngine.start();
      const consoleSpy = vi.spyOn(console, 'warn');
      
      gameEngine.resume();
      
      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });
  });

  describe('Delta Time Calculation', () => {
    beforeEach(async () => {
      await gameEngine.init();
    });

    it('should calculate delta time correctly', (done) => {
      gameEngine.start();
      
      // Wait for a few frames
      setTimeout(() => {
        const deltaTime = gameEngine.getDeltaTime();
        
        expect(deltaTime).toBeGreaterThan(0);
        expect(deltaTime).toBeLessThan(0.1); // Should be capped at 0.1
        
        gameEngine.stop();
        done();
      }, 100);
    });

    it('should cap delta time at 0.1 seconds', () => {
      gameEngine.start();
      
      // Simulate large time jump
      gameEngine.lastFrameTime = performance.now() - 5000; // 5 seconds ago
      gameEngine.gameLoop();
      
      expect(gameEngine.getDeltaTime()).toBeLessThanOrEqual(0.1);
      
      gameEngine.stop();
    });

    it('should track elapsed time', (done) => {
      gameEngine.start();
      
      setTimeout(() => {
        const elapsedTime = gameEngine.getElapsedTime();
        
        expect(elapsedTime).toBeGreaterThan(0);
        
        gameEngine.stop();
        done();
      }, 100);
    });

    it('should not update elapsed time when paused', (done) => {
      gameEngine.start();
      
      setTimeout(() => {
        gameEngine.pause();
        const elapsedBeforePause = gameEngine.getElapsedTime();
        
        setTimeout(() => {
          const elapsedAfterPause = gameEngine.getElapsedTime();
          
          // Elapsed time should not change while paused
          expect(elapsedAfterPause).toBe(elapsedBeforePause);
          
          gameEngine.stop();
          done();
        }, 50);
      }, 50);
    });
  });

  describe('Subsystem Management', () => {
    beforeEach(async () => {
      await gameEngine.init();
    });

    it('should register subsystems', () => {
      const mockSubsystem = {
        update: vi.fn()
      };
      
      gameEngine.registerSubsystem(mockSubsystem);
      
      expect(gameEngine.subsystems).toContain(mockSubsystem);
    });

    it('should update registered subsystems', (done) => {
      const mockSubsystem = {
        update: vi.fn()
      };
      
      gameEngine.registerSubsystem(mockSubsystem);
      gameEngine.start();
      
      setTimeout(() => {
        expect(mockSubsystem.update).toHaveBeenCalled();
        expect(mockSubsystem.update).toHaveBeenCalledWith(expect.any(Number));
        
        gameEngine.stop();
        done();
      }, 100);
    });

    it('should not update subsystems when paused', (done) => {
      const mockSubsystem = {
        update: vi.fn()
      };
      
      gameEngine.registerSubsystem(mockSubsystem);
      gameEngine.start();
      gameEngine.pause();
      
      const callCountBeforePause = mockSubsystem.update.mock.calls.length;
      
      setTimeout(() => {
        const callCountAfterPause = mockSubsystem.update.mock.calls.length;
        
        // Should not have been called while paused
        expect(callCountAfterPause).toBe(callCountBeforePause);
        
        gameEngine.stop();
        done();
      }, 50);
    });

    it('should handle subsystem errors gracefully', (done) => {
      const errorSubsystem = {
        update: vi.fn(() => {
          throw new Error('Subsystem error');
        })
      };
      
      const consoleSpy = vi.spyOn(console, 'error');
      
      gameEngine.registerSubsystem(errorSubsystem);
      gameEngine.start();
      
      setTimeout(() => {
        expect(consoleSpy).toHaveBeenCalled();
        expect(gameEngine.getIsRunning()).toBe(true); // Should still be running
        
        consoleSpy.mockRestore();
        gameEngine.stop();
        done();
      }, 100);
    });

    it('should not register invalid subsystems', () => {
      gameEngine.registerSubsystem(null);
      gameEngine.registerSubsystem({});
      gameEngine.registerSubsystem({ noUpdateMethod: true });
      
      expect(gameEngine.subsystems.length).toBe(0);
    });
  });

  describe('FPS Tracking', () => {
    beforeEach(async () => {
      await gameEngine.init();
    });

    it('should track FPS', (done) => {
      gameEngine.start();
      
      setTimeout(() => {
        const fps = gameEngine.getFPS();
        
        expect(fps).toBeGreaterThanOrEqual(0);
        
        gameEngine.stop();
        done();
      }, 1100); // Wait for FPS update (happens every 1 second)
    });

    it('should warn when FPS drops below target', (done) => {
      const consoleSpy = vi.spyOn(console, 'warn');
      
      gameEngine.config.targetFPS = 1000; // Set unrealistic target
      gameEngine.start();
      
      setTimeout(() => {
        expect(consoleSpy).toHaveBeenCalledWith(
          expect.stringContaining('FPS below target')
        );
        
        consoleSpy.mockRestore();
        gameEngine.stop();
        done();
      }, 1100);
    });
  });

  describe('Window Resize Handling', () => {
    beforeEach(async () => {
      await gameEngine.init();
    });

    it('should handle window resize', () => {
      const initialAspect = gameEngine.camera.aspect;
      
      // Mock container size change (jsdom doesn't update clientWidth/clientHeight from style)
      Object.defineProperty(container, 'clientWidth', { value: 1024, configurable: true });
      Object.defineProperty(container, 'clientHeight', { value: 768, configurable: true });
      
      // Trigger resize
      gameEngine.handleResize();
      
      const newAspect = gameEngine.camera.aspect;
      
      expect(newAspect).not.toBe(initialAspect);
      expect(newAspect).toBeCloseTo(1024 / 768, 2);
    });
  });

  describe('Cleanup', () => {
    beforeEach(async () => {
      await gameEngine.init();
    });

    it('should dispose of resources', () => {
      gameEngine.start();
      gameEngine.dispose();
      
      expect(gameEngine.renderer).toBeNull();
      expect(gameEngine.scene).toBeNull();
      expect(gameEngine.camera).toBeNull();
      expect(gameEngine.getIsRunning()).toBe(false);
      expect(gameEngine.subsystems.length).toBe(0);
    });

    it('should remove canvas from DOM', () => {
      gameEngine.dispose();
      
      const canvas = container.querySelector('canvas');
      expect(canvas).toBeNull();
    });

    it('should remove event listeners', () => {
      const removeEventListenerSpy = vi.spyOn(window, 'removeEventListener');
      
      gameEngine.dispose();
      
      expect(removeEventListenerSpy).toHaveBeenCalledWith('resize', gameEngine.handleResize);
      
      removeEventListenerSpy.mockRestore();
    });
  });

  describe('State Transitions', () => {
    beforeEach(async () => {
      await gameEngine.init();
    });

    it('should transition from stopped to running', () => {
      expect(gameEngine.getIsRunning()).toBe(false);
      
      gameEngine.start();
      
      expect(gameEngine.getIsRunning()).toBe(true);
      expect(gameEngine.getIsPaused()).toBe(false);
    });

    it('should transition from running to paused', () => {
      gameEngine.start();
      
      gameEngine.pause();
      
      expect(gameEngine.getIsRunning()).toBe(true);
      expect(gameEngine.getIsPaused()).toBe(true);
    });

    it('should transition from paused to running', () => {
      gameEngine.start();
      gameEngine.pause();
      
      gameEngine.resume();
      
      expect(gameEngine.getIsRunning()).toBe(true);
      expect(gameEngine.getIsPaused()).toBe(false);
    });

    it('should transition from running to stopped', () => {
      gameEngine.start();
      
      gameEngine.stop();
      
      expect(gameEngine.getIsRunning()).toBe(false);
      expect(gameEngine.getIsPaused()).toBe(false);
    });
  });
});
