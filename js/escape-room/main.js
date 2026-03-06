/**
 * Horror Escape Room Game - Main Entry Point
 * 
 * This entry point wires the existing engine to the escape-room.html UI.
 */

import * as THREE from 'three';
import { HorrorEscapeGame } from './engine/GameEngine.js';

console.log('Horror Escape Room Game - Initializing...');

// Game configuration
const gameConfig = {
    containerId: 'canvas-container',
    levelId: 'mansion_level_1',
    graphics: {
        quality: 'medium',
        shadows: true,
        antialiasing: true
    },
    audio: {
        masterVolume: 0.7,
        effectsVolume: 0.8,
        ambientVolume: 0.4,
        enabled: true
    }
};

let game = null;
let sceneSetup = false;

function $(id) {
    return document.getElementById(id);
}

function show(el) {
    if (el) el.style.display = 'flex';
}

function hide(el) {
    if (el) el.style.display = 'none';
}

function ensureCrosshair() {
    const overlay = $('hud-overlay');
    if (!overlay) return;
    if (overlay.querySelector('.crosshair')) return;
    const crosshair = document.createElement('div');
    crosshair.className = 'crosshair';
    overlay.appendChild(crosshair);
}

function setupMinimalScene() {
    if (!game || !game.scene || !game.camera) return;
    if (sceneSetup) return;
    sceneSetup = true;

    const ambient = new THREE.AmbientLight(0xff4444, 0.25);
    game.scene.add(ambient);

    const moon = new THREE.DirectionalLight(0xffffff, 0.9);
    moon.position.set(4, 8, 2);
    moon.castShadow = true;
    game.scene.add(moon);

    const floorGeo = new THREE.PlaneGeometry(50, 50);
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.95, metalness: 0.0 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    game.scene.add(floor);

    const markerGeo = new THREE.BoxGeometry(0.6, 0.6, 0.6);
    const markerMat = new THREE.MeshStandardMaterial({ color: 0xff4444, emissive: 0x220000 });
    const marker = new THREE.Mesh(markerGeo, markerMat);
    marker.position.set(0, 1.2, -4);
    marker.castShadow = true;
    game.scene.add(marker);

    game.camera.position.set(0, 1.7, 2.5);
    game.camera.lookAt(0, 1.2, -4);

    game.registerSubsystem({
        update: (deltaTime) => {
            marker.rotation.y += deltaTime * 0.6;
            const t = game.getElapsedTime();
            marker.position.y = 1.2 + Math.sin(t * 1.8) * 0.15;
        }
    });
}

async function initEngine() {
    if (game) return game;

    game = new HorrorEscapeGame({
        containerId: gameConfig.containerId,
        antialias: gameConfig.graphics.antialiasing,
        targetFPS: 30
    });

    await game.init();
    setupMinimalScene();
    ensureCrosshair();
    return game;
}

function bindUI() {
    const newGameBtn = $('new-game-btn');
    const continueBtn = $('continue-btn');
    const exitMenuBtn = $('exit-menu-btn');
    const resumeBtn = $('resume-btn');
    const exitBtn = $('exit-btn');
    const settingsBtn = $('settings-btn');
    const settingsMenuBtn = $('settings-menu-btn');
    const settingsBackBtn = $('settings-back-btn');

    const mainMenu = $('main-menu');
    const pauseMenu = $('pause-menu');
    const settingsMenu = $('settings-menu');

    newGameBtn?.addEventListener('click', async () => {
        hide(mainMenu);
        hide(pauseMenu);
        hide(settingsMenu);
        await initEngine();
        game.start();
        $('objective-text').textContent = 'Find the key. Escape the mansion.';
    });

    continueBtn?.addEventListener('click', async () => {
        hide(mainMenu);
        hide(pauseMenu);
        hide(settingsMenu);
        await initEngine();
        if (game.getIsRunning()) {
            game.resume();
        } else {
            game.start();
        }
    });

    exitMenuBtn?.addEventListener('click', () => {
        window.location.href = 'Game.html';
    });

    resumeBtn?.addEventListener('click', () => {
        hide(pauseMenu);
        game?.resume();
    });

    exitBtn?.addEventListener('click', () => {
        game?.dispose();
        game = null;
        sceneSetup = false;
        show(mainMenu);
        hide(pauseMenu);
        hide(settingsMenu);
        $('objective-text').textContent = 'Find a way to escape';
    });

    settingsBtn?.addEventListener('click', () => {
        hide(pauseMenu);
        show(settingsMenu);
    });

    settingsMenuBtn?.addEventListener('click', () => {
        hide(mainMenu);
        show(settingsMenu);
    });

    settingsBackBtn?.addEventListener('click', () => {
        hide(settingsMenu);
        if (game?.getIsRunning()) {
            show(pauseMenu);
        } else {
            show(mainMenu);
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        if (!game?.getIsRunning()) return;

        const pauseVisible = pauseMenu && pauseMenu.style.display !== 'none';
        if (pauseVisible) {
            hide(pauseMenu);
            game.resume();
        } else {
            show(pauseMenu);
            game.pause();
        }
    });

    const masterVolume = $('master-volume');
    const masterVolumeValue = $('master-volume-value');
    masterVolume?.addEventListener('input', () => {
        if (masterVolumeValue) masterVolumeValue.textContent = `${masterVolume.value}%`;
    });
    const effectsVolume = $('effects-volume');
    const effectsVolumeValue = $('effects-volume-value');
    effectsVolume?.addEventListener('input', () => {
        if (effectsVolumeValue) effectsVolumeValue.textContent = `${effectsVolume.value}%`;
    });
    const ambientVolume = $('ambient-volume');
    const ambientVolumeValue = $('ambient-volume-value');
    ambientVolume?.addEventListener('input', () => {
        if (ambientVolumeValue) ambientVolumeValue.textContent = `${ambientVolume.value}%`;
    });
}

// Initialize game when DOM is ready
document.addEventListener('DOMContentLoaded', async () => {
    console.log('DOM loaded, starting game initialization...');
    
    try {
        // Show loading screen
        const loadingScreen = document.getElementById('loading-screen');
        const loadingProgress = document.getElementById('loading-progress');
        const loadingText = document.getElementById('loading-text');
        
        bindUI();

        // Simulate loading progress and then show the menu.
        let progress = 0;
        const loadingInterval = setInterval(() => {
            progress += 10;
            loadingProgress.style.width = `${progress}%`;

            if (progress >= 100) {
                clearInterval(loadingInterval);
                loadingText.textContent = 'Ready!';

                setTimeout(() => {
                    loadingScreen.style.display = 'none';
                    $('game-container').style.display = 'block';
                    ensureCrosshair();
                    console.log('Game container displayed');
                }, 250);
            } else {
                loadingText.textContent = `Loading assets... ${progress}%`;
            }
        }, 150);
        
    } catch (error) {
        console.error('Failed to initialize game:', error);
        alert('Failed to load the game. Please refresh the page and try again.');
    }
});

// Handle window resize
window.addEventListener('resize', () => {
    if (!game) {
        console.log('Window resized');
        return;
    }
    game.handleResize?.();
});

// Handle visibility change (pause when tab is hidden)
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        console.log('Tab hidden - pausing game');
        // TODO: Pause game
    } else {
        console.log('Tab visible - resuming game');
        // TODO: Resume game if not manually paused
    }
});

// Export for use in other modules
export { gameConfig };
