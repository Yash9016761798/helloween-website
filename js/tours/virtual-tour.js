/**
 * Virtual Tour System
 * Handles 360° panoramic tours with interactive hotspots
 */

class VirtualTour {
    constructor() {
        this.currentTour = null;
        this.canvas = null;
        this.ctx = null;
        this.panoramaImage = null;
        this.viewAngle = { x: 0, y: 0 };
        this.isDragging = false;
        this.lastMousePos = { x: 0, y: 0 };
        this.hotspots = [];
        this.discoveredHotspots = new Set();
        this.hiddenElements = new Set();
        this.audioEnabled = true;
        this.isFullscreen = false;
        this.userId = null;
        this.tourProgress = {
            hotspotsFound: 0,
            hiddenFound: 0,
            totalHotspots: 0,
            totalHidden: 0,
            startTime: null,
            completed: false
        };
        
        this.initializeTours();
        this.setupEventListeners();
    }

    /**
     * Initialize tour data
     */
    initializeTours() {
        this.tourData = {
            'abandoned-mansion': {
                name: 'Abandoned Mansion',
                panorama: 'images/tours/mansion-360.jpg',
                description: 'A once-grand Victorian mansion',
                hotspots: [
                    {
                        id: 'grand-staircase',
                        x: 0.3, y: 0.4,
                        title: 'Grand Staircase',
                        description: 'The ornate staircase where Lady Margaret was last seen. The banister still bears her fingerprints.',
                        type: 'info',
                        icon: '🪜',
                        hidden: false
                    },
                    {
                        id: 'ballroom',
                        x: 0.6, y: 0.3,
                        title: 'Grand Ballroom',
                        description: 'Once filled with music and laughter, now only echoes remain. The chandelier still sways without wind.',
                        type: 'info',
                        icon: '💃',
                        hidden: false
                    },
                    {
                        id: 'portrait',
                        x: 0.8, y: 0.2,
                        title: 'Family Portrait',
                        description: 'The eyes in this portrait seem to follow you. Notice how the youngest daughter appears to be crying.',
                        type: 'interactive',
                        icon: '🖼️',
                        hidden: false,
                        action: 'Examine Closer'
                    },
                    {
                        id: 'hidden-door',
                        x: 0.1, y: 0.6,
                        title: 'Secret Passage',
                        description: 'A hidden door behind the bookshelf. Who knows what secrets lie beyond?',
                        type: 'interactive',
                        icon: '🚪',
                        hidden: true,
                        action: 'Open Door'
                    },
                    {
                        id: 'piano',
                        x: 0.5, y: 0.7,
                        title: 'Haunted Piano',
                        description: 'The piano plays by itself at midnight. The keys are stained with something dark.',
                        type: 'interactive',
                        icon: '🎹',
                        hidden: false,
                        action: 'Play a Note'
                    }
                ]
            },
            'haunted-cemetery': {
                name: 'Moonlit Cemetery',
                panorama: 'images/tours/cemetery-360.jpg',
                description: 'Ancient tombstones under pale moonlight',
                hotspots: [
                    {
                        id: 'old-mausoleum',
                        x: 0.4, y: 0.3,
                        title: 'Ancient Mausoleum',
                        description: 'The Blackwood family crypt. The door is slightly ajar, and cold air flows from within.',
                        type: 'info',
                        icon: '⚰️',
                        hidden: false
                    },
                    {
                        id: 'weeping-angel',
                        x: 0.7, y: 0.2,
                        title: 'Weeping Angel Statue',
                        description: 'This angel statue weeps real tears. Local legend says it cries for the innocent.',
                        type: 'info',
                        icon: '😇',
                        hidden: false
                    },
                    {
                        id: 'fresh-grave',
                        x: 0.2, y: 0.8,
                        title: 'Recently Disturbed Grave',
                        description: 'The earth here has been recently disturbed. The headstone reads a date from tomorrow.',
                        type: 'interactive',
                        icon: '🪦',
                        hidden: true,
                        action: 'Investigate'
                    }
                ]
            },
            'dark-forest': {
                name: 'Whispering Woods',
                panorama: 'images/tours/forest-360.jpg',
                description: 'Ancient trees with dark secrets',
                hotspots: [
                    {
                        id: 'twisted-tree',
                        x: 0.5, y: 0.4,
                        title: 'The Hanging Tree',
                        description: 'This gnarled oak has witnessed unspeakable acts. The rope marks are still visible.',
                        type: 'info',
                        icon: '🌳',
                        hidden: false
                    },
                    {
                        id: 'forest-shrine',
                        x: 0.3, y: 0.6,
                        title: 'Forgotten Shrine',
                        description: 'An ancient shrine to forgotten gods. Fresh offerings suggest someone still visits.',
                        type: 'interactive',
                        icon: '⛩️',
                        hidden: false,
                        action: 'Leave Offering'
                    },
                    {
                        id: 'glowing-eyes',
                        x: 0.8, y: 0.3,
                        title: 'Watching Eyes',
                        description: 'Something with glowing eyes watches from the shadows. It doesn\'t seem entirely animal.',
                        type: 'info',
                        icon: '👀',
                        hidden: true
                    },
                    {
                        id: 'fairy-ring',
                        x: 0.6, y: 0.8,
                        title: 'Fairy Ring',
                        description: 'A perfect circle of mushrooms. Step inside at your own risk.',
                        type: 'interactive',
                        icon: '🍄',
                        hidden: true,
                        action: 'Step Inside'
                    }
                ]
            },
            'old-church': {
                name: 'Abandoned Chapel',
                panorama: 'images/tours/church-360.jpg',
                description: 'A once-sacred place fallen to ruin',
                hotspots: [
                    {
                        id: 'altar',
                        x: 0.5, y: 0.4,
                        title: 'Desecrated Altar',
                        description: 'The altar bears strange symbols carved into the stone. The cross has been inverted.',
                        type: 'info',
                        icon: '⛪',
                        hidden: false
                    },
                    {
                        id: 'confessional',
                        x: 0.2, y: 0.6,
                        title: 'Confessional Booth',
                        description: 'Whispers can still be heard from within. The last confession was never finished.',
                        type: 'interactive',
                        icon: '🗣️',
                        hidden: false,
                        action: 'Listen'
                    },
                    {
                        id: 'bell-tower',
                        x: 0.8, y: 0.1,
                        title: 'Bell Tower',
                        description: 'The bell rings at midnight without anyone pulling the rope. It tolls for the damned.',
                        type: 'info',
                        icon: '🔔',
                        hidden: true
                    }
                ]
            },
            'ghost-ship': {
                name: 'Phantom Vessel',
                panorama: 'images/tours/ship-360.jpg',
                description: 'A cursed ship sailing eternal seas',
                hotspots: [
                    {
                        id: 'captains-quarters',
                        x: 0.4, y: 0.3,
                        title: 'Captain\'s Quarters',
                        description: 'The captain\'s log ends mid-sentence. His skeleton still sits at the desk.',
                        type: 'interactive',
                        icon: '👨‍✈️',
                        hidden: false,
                        action: 'Read Log'
                    },
                    {
                        id: 'treasure-chest',
                        x: 0.7, y: 0.7,
                        title: 'Cursed Treasure',
                        description: 'Gold and jewels that cost the crew their souls. The chest is warm to the touch.',
                        type: 'interactive',
                        icon: '💰',
                        hidden: false,
                        action: 'Open Chest'
                    },
                    {
                        id: 'crows-nest',
                        x: 0.5, y: 0.1,
                        title: 'Crow\'s Nest',
                        description: 'The lookout post where the first mate spotted their doom. A spyglass still points toward the horizon.',
                        type: 'info',
                        icon: '🔭',
                        hidden: false
                    },
                    {
                        id: 'ghost-crew',
                        x: 0.1, y: 0.5,
                        title: 'Spectral Crew',
                        description: 'The ghostly crew still works the ship. They don\'t seem to notice they\'re dead.',
                        type: 'info',
                        icon: '👻',
                        hidden: true
                    },
                    {
                        id: 'ships-wheel',
                        x: 0.6, y: 0.4,
                        title: 'Ship\'s Wheel',
                        description: 'The wheel turns by itself, steering toward destinations unknown. The compass spins wildly.',
                        type: 'interactive',
                        icon: '⚓',
                        hidden: false,
                        action: 'Take the Wheel'
                    },
                    {
                        id: 'message-bottle',
                        x: 0.9, y: 0.8,
                        title: 'Message in a Bottle',
                        description: 'A bottle containing a desperate plea for help. The message is written in blood.',
                        type: 'interactive',
                        icon: '💌',
                        hidden: true,
                        action: 'Read Message'
                    }
                ]
            },
            'witch-hut': {
                name: 'Witch\'s Hut',
                panorama: 'images/tours/hut-360.jpg',
                description: 'A mysterious dwelling in the swamp',
                hotspots: [
                    {
                        id: 'cauldron',
                        x: 0.5, y: 0.6,
                        title: 'Bubbling Cauldron',
                        description: 'The cauldron still bubbles with an unknown brew. Strange ingredients float on the surface.',
                        type: 'interactive',
                        icon: '🧪',
                        hidden: false,
                        action: 'Stir Cauldron'
                    },
                    {
                        id: 'spell-books',
                        x: 0.3, y: 0.4,
                        title: 'Ancient Grimoires',
                        description: 'Books of forbidden knowledge. The pages turn by themselves, revealing dark secrets.',
                        type: 'interactive',
                        icon: '📚',
                        hidden: false,
                        action: 'Read Spell'
                    },
                    {
                        id: 'crystal-ball',
                        x: 0.7, y: 0.3,
                        title: 'Scrying Crystal',
                        description: 'The crystal ball shows visions of the future. What you see may not be pleasant.',
                        type: 'interactive',
                        icon: '🔮',
                        hidden: false,
                        action: 'Gaze Into Crystal'
                    },
                    {
                        id: 'herb-garden',
                        x: 0.8, y: 0.7,
                        title: 'Poisonous Garden',
                        description: 'Deadly nightshade and other toxic plants grow here. The witch knew her herbs well.',
                        type: 'info',
                        icon: '🌿',
                        hidden: false
                    },
                    {
                        id: 'ritual-circle',
                        x: 0.2, y: 0.8,
                        title: 'Summoning Circle',
                        description: 'A circle of power used to call forth entities from other realms. The candles still burn.',
                        type: 'interactive',
                        icon: '⭕',
                        hidden: true,
                        action: 'Enter Circle'
                    }
                ]
            },
            'underground-catacombs': {
                name: 'Underground Catacombs',
                panorama: 'images/tours/catacombs-360.jpg',
                description: 'Ancient burial chambers beneath the city',
                hotspots: [
                    {
                        id: 'bone-wall',
                        x: 0.4, y: 0.5,
                        title: 'Wall of Bones',
                        description: 'Thousands of skulls and bones arranged in intricate patterns. Each tells a story of the dead.',
                        type: 'info',
                        icon: '💀',
                        hidden: false
                    },
                    {
                        id: 'ancient-tomb',
                        x: 0.7, y: 0.3,
                        title: 'Ancient Sarcophagus',
                        description: 'A stone coffin covered in hieroglyphs. Something moves inside when you approach.',
                        type: 'interactive',
                        icon: '⚱️',
                        hidden: false,
                        action: 'Open Sarcophagus'
                    },
                    {
                        id: 'underground-river',
                        x: 0.1, y: 0.7,
                        title: 'River Styx',
                        description: 'Dark waters flow through the catacombs. Legend says it carries souls to the underworld.',
                        type: 'info',
                        icon: '🌊',
                        hidden: false
                    },
                    {
                        id: 'secret-chamber',
                        x: 0.9, y: 0.2,
                        title: 'Hidden Chamber',
                        description: 'A secret room behind a false wall. Ancient treasures and cursed artifacts lie within.',
                        type: 'interactive',
                        icon: '🗝️',
                        hidden: true,
                        action: 'Enter Chamber'
                    },
                    {
                        id: 'bone-throne',
                        x: 0.5, y: 0.8,
                        title: 'Throne of Bones',
                        description: 'A macabre throne made entirely of human bones. The seat of an ancient necromancer.',
                        type: 'interactive',
                        icon: '👑',
                        hidden: true,
                        action: 'Sit on Throne'
                    }
                ]
            },
            'haunted-lighthouse': {
                name: 'Cursed Lighthouse',
                panorama: 'images/tours/lighthouse-360.jpg',
                description: 'A lighthouse that guides ships to their doom',
                hotspots: [
                    {
                        id: 'lighthouse-lamp',
                        x: 0.5, y: 0.1,
                        title: 'Cursed Beacon',
                        description: 'The lighthouse beam that lures ships to crash on the rocks. It burns with an unnatural flame.',
                        type: 'interactive',
                        icon: '💡',
                        hidden: false,
                        action: 'Light the Beacon'
                    },
                    {
                        id: 'keepers-log',
                        x: 0.3, y: 0.4,
                        title: 'Keeper\'s Logbook',
                        description: 'The final entries speak of strange lights in the water and voices calling from the sea.',
                        type: 'interactive',
                        icon: '📖',
                        hidden: false,
                        action: 'Read Log'
                    },
                    {
                        id: 'spiral-stairs',
                        x: 0.6, y: 0.6,
                        title: 'Endless Staircase',
                        description: 'Stairs that seem to go on forever. Some say they lead to other dimensions.',
                        type: 'info',
                        icon: '🌀',
                        hidden: false
                    },
                    {
                        id: 'shipwreck-view',
                        x: 0.8, y: 0.7,
                        title: 'Shipwreck Graveyard',
                        description: 'The rocky shore below is littered with the remains of doomed vessels.',
                        type: 'info',
                        icon: '⚓',
                        hidden: false
                    },
                    {
                        id: 'ghost-keeper',
                        x: 0.2, y: 0.3,
                        title: 'Phantom Keeper',
                        description: 'The ghostly figure of the lighthouse keeper still tends to his duties.',
                        type: 'interactive',
                        icon: '👻',
                        hidden: true,
                        action: 'Speak to Keeper'
                    },
                    {
                        id: 'sea-monster',
                        x: 0.9, y: 0.8,
                        title: 'Leviathan\'s Eye',
                        description: 'A massive eye watching from the depths. The creature that feeds on shipwrecked souls.',
                        type: 'info',
                        icon: '👁️',
                        hidden: true
                    }
                ]
            }
        };
        
        // Initialize weather and atmospheric systems
        this.weatherEnabled = true;
        this.atmosphericEffects = true;
        this.dynamicLighting = true;
    }
}
    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Listen for auth changes
        document.addEventListener('horrorAuthStateChange', (event) => {
            const { user } = event.detail;
            if (user) {
                this.userId = user.userId;
            }
        });

        // Mouse/touch events for panorama navigation
        document.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        document.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        document.addEventListener('mouseup', (e) => this.handleMouseUp(e));
        document.addEventListener('wheel', (e) => this.handleWheel(e));

        // Touch events for mobile
        document.addEventListener('touchstart', (e) => this.handleTouchStart(e));
        document.addEventListener('touchmove', (e) => this.handleTouchMove(e));
        document.addEventListener('touchend', (e) => this.handleTouchEnd(e));

        // Keyboard navigation
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));

        // Window resize
        window.addEventListener('resize', () => this.resizeCanvas());
    }

    /**
     * Initialize tours page
     */
    async initialize() {
        try {
            // Check authentication
            const user = horrorAuth.getCurrentUser();
            if (user) {
                this.userId = user.userId;
            }

            // Load user progress for tours
            await this.loadUserProgress();
            
            // Update location cards with progress
            this.updateLocationCards();
            
        } catch (error) {
            console.error('Failed to initialize tours:', error);
        }
    }

    /**
     * Start a virtual tour
     */
    async startTour(tourId) {
        try {
            this.currentTour = tourId;
            const tourData = this.tourData[tourId];
            
            if (!tourData) {
                throw new Error(`Tour ${tourId} not found`);
            }

            // Show tour viewer
            document.getElementById('tourViewer').style.display = 'block';
            document.getElementById('currentTourName').textContent = tourData.name;
            
            // Show loading message
            HorrorUtils.showNotification('Generating 3D environment...', 'info', 2000);
            
            // Initialize canvas
            this.initializeCanvas();
            
            // Load panorama image (now generates 3D environment)
            await this.loadPanorama(tourData.panorama);
            
            // Setup hotspots
            this.setupHotspots(tourData.hotspots);
            
            // Initialize progress tracking
            this.initializeProgress();
            
            // Show interaction instructions after a delay
            setTimeout(() => {
                HorrorUtils.showNotification('🖱️ Drag to look around • Click hotspots to interact • Use arrow keys to navigate', 'info', 4000);
            }, 3000);
            
            // Award points for starting tour
            if (horrorProfile.getCurrentProfile()) {
                await horrorProfile.awardScarePoints('tour_started');
                await horrorProfile.awardExperience('tour_started');
            }
            
            // Play ambient sound
            this.playAmbientSound(tourId);
            
        } catch (error) {
            console.error('Failed to start tour:', error);
            HorrorUtils.showNotification('Failed to load virtual tour', 'error');
        }
    }
    /**
     * Initialize canvas for panorama display
     */
    initializeCanvas() {
        this.canvas = document.getElementById('panoramaCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.resizeCanvas();
    }

    /**
     * Resize canvas to fit viewport
     */
    resizeCanvas() {
        if (!this.canvas) return;
        
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        
        if (this.panoramaImage) {
            this.renderPanorama();
        }
    }

    /**
     * Load panorama image
     */
    async loadPanorama(imagePath) {
        return new Promise((resolve, reject) => {
            // For demo purposes, always use the generated 3D environment
            // In production, you would try to load the image first
            this.createFallbackPanorama();
            resolve();
            
            /* Original image loading code (commented out for demo):
            this.panoramaImage = new Image();
            this.panoramaImage.onload = () => {
                this.renderPanorama();
                resolve();
            };
            this.panoramaImage.onerror = () => {
                this.createFallbackPanorama();
                resolve();
            };
            this.panoramaImage.src = imagePath;
            */
        });
    }

    /**
     * Create fallback panorama when image fails to load
     */
    createFallbackPanorama() {
        const canvas = document.createElement('canvas');
        canvas.width = 2048;
        canvas.height = 1024;
        const ctx = canvas.getContext('2d');
        
        // Generate location-specific 3D environment
        this.generateLocationEnvironment(ctx, canvas.width, canvas.height);
        
        this.panoramaImage = canvas;
        this.renderPanorama();
    }

    /**
     * Generate 3D-looking environment based on current location
     */
    generateLocationEnvironment(ctx, width, height) {
        switch(this.currentTour) {
            case 'abandoned-mansion':
                this.generateMansionEnvironment(ctx, width, height);
                break;
            case 'haunted-cemetery':
                this.generateCemeteryEnvironment(ctx, width, height);
                break;
            case 'dark-forest':
                this.generateForestEnvironment(ctx, width, height);
                break;
            case 'old-church':
                this.generateChurchEnvironment(ctx, width, height);
                break;
            case 'ghost-ship':
                this.generateShipEnvironment(ctx, width, height);
                break;
            case 'witch-hut':
                this.generateHutEnvironment(ctx, width, height);
                break;
            case 'underground-catacombs':
                this.generateCatacombsEnvironment(ctx, width, height);
                break;
            case 'haunted-lighthouse':
                this.generateLighthouseEnvironment(ctx, width, height);
                break;
            default:
                this.generateGenericEnvironment(ctx, width, height);
        }
    }

    /**
     * Generate mansion interior environment
     */
    generateMansionEnvironment(ctx, width, height) {
        // Sky/ceiling gradient
        const skyGradient = ctx.createLinearGradient(0, 0, 0, height * 0.4);
        skyGradient.addColorStop(0, '#2a1810');
        skyGradient.addColorStop(1, '#1a1008');
        ctx.fillStyle = skyGradient;
        ctx.fillRect(0, 0, width, height * 0.4);
        
        // Floor gradient
        const floorGradient = ctx.createLinearGradient(0, height * 0.6, 0, height);
        floorGradient.addColorStop(0, '#3a2820');
        floorGradient.addColorStop(1, '#1a0f08');
        ctx.fillStyle = floorGradient;
        ctx.fillRect(0, height * 0.6, width, height * 0.4);
        
        // Walls with perspective
        this.drawPerspectiveWalls(ctx, width, height, '#4a3830', '#2a1810');
        
        // Add mansion details
        this.addMansionDetails(ctx, width, height);
    }

    /**
     * Generate cemetery environment
     */
    generateCemeteryEnvironment(ctx, width, height) {
        // Night sky gradient
        const skyGradient = ctx.createLinearGradient(0, 0, 0, height * 0.5);
        skyGradient.addColorStop(0, '#0a0a1a');
        skyGradient.addColorStop(0.7, '#1a1a2a');
        skyGradient.addColorStop(1, '#2a2a3a');
        ctx.fillStyle = skyGradient;
        ctx.fillRect(0, 0, width, height * 0.5);
        
        // Ground
        const groundGradient = ctx.createLinearGradient(0, height * 0.5, 0, height);
        groundGradient.addColorStop(0, '#2a3a2a');
        groundGradient.addColorStop(1, '#1a2a1a');
        ctx.fillStyle = groundGradient;
        ctx.fillRect(0, height * 0.5, width, height * 0.5);
        
        // Add cemetery elements
        this.addCemeteryDetails(ctx, width, height);
    }

    /**
     * Generate forest environment
     */
    generateForestEnvironment(ctx, width, height) {
        // Dark forest canopy
        const canopyGradient = ctx.createLinearGradient(0, 0, 0, height * 0.6);
        canopyGradient.addColorStop(0, '#0a1a0a');
        canopyGradient.addColorStop(1, '#1a2a1a');
        ctx.fillStyle = canopyGradient;
        ctx.fillRect(0, 0, width, height * 0.6);
        
        // Forest floor
        const floorGradient = ctx.createLinearGradient(0, height * 0.6, 0, height);
        floorGradient.addColorStop(0, '#2a1a0a');
        floorGradient.addColorStop(1, '#1a0f05');
        ctx.fillStyle = floorGradient;
        ctx.fillRect(0, height * 0.6, width, height * 0.4);
        
        // Add forest details
        this.addForestDetails(ctx, width, height);
    }

    /**
     * Generate church environment
     */
    generateChurchEnvironment(ctx, width, height) {
        // Vaulted ceiling
        const ceilingGradient = ctx.createLinearGradient(0, 0, 0, height * 0.4);
        ceilingGradient.addColorStop(0, '#2a2a2a');
        ceilingGradient.addColorStop(1, '#1a1a1a');
        ctx.fillStyle = ceilingGradient;
        ctx.fillRect(0, 0, width, height * 0.4);
        
        // Stone floor
        ctx.fillStyle = '#3a3a3a';
        ctx.fillRect(0, height * 0.7, width, height * 0.3);
        
        // Add church details
        this.addChurchDetails(ctx, width, height);
    }

    /**
     * Generate ship environment
     */
    generateShipEnvironment(ctx, width, height) {
        // Ocean horizon
        const skyGradient = ctx.createLinearGradient(0, 0, 0, height * 0.4);
        skyGradient.addColorStop(0, '#1a1a2a');
        skyGradient.addColorStop(1, '#2a2a3a');
        ctx.fillStyle = skyGradient;
        ctx.fillRect(0, 0, width, height * 0.4);
        
        // Ocean
        const oceanGradient = ctx.createLinearGradient(0, height * 0.4, 0, height * 0.7);
        oceanGradient.addColorStop(0, '#0a2a3a');
        oceanGradient.addColorStop(1, '#051a2a');
        ctx.fillStyle = oceanGradient;
        ctx.fillRect(0, height * 0.4, width, height * 0.3);
        
        // Ship deck
        ctx.fillStyle = '#3a2a1a';
        ctx.fillRect(0, height * 0.7, width, height * 0.3);
        
        // Add ship details
        this.addShipDetails(ctx, width, height);
    }

    /**
     * Generate witch hut environment
     */
    generateHutEnvironment(ctx, width, height) {
        // Swamp sky
        const skyGradient = ctx.createLinearGradient(0, 0, 0, height * 0.5);
        skyGradient.addColorStop(0, '#1a2a1a');
        skyGradient.addColorStop(1, '#2a3a2a');
        ctx.fillStyle = skyGradient;
        ctx.fillRect(0, 0, width, height * 0.5);
        
        // Swamp water
        const waterGradient = ctx.createLinearGradient(0, height * 0.5, 0, height);
        waterGradient.addColorStop(0, '#2a3a1a');
        waterGradient.addColorStop(1, '#1a2a0a');
        ctx.fillStyle = waterGradient;
        ctx.fillRect(0, height * 0.5, width, height * 0.5);
        
        // Add hut details
        this.addHutDetails(ctx, width, height);
    }

    /**
     * Generate catacombs environment
     */
    generateCatacombsEnvironment(ctx, width, height) {
        // Stone ceiling
        const ceilingGradient = ctx.createLinearGradient(0, 0, 0, height * 0.3);
        ceilingGradient.addColorStop(0, '#2a2a2a');
        ceilingGradient.addColorStop(1, '#1a1a1a');
        ctx.fillStyle = ceilingGradient;
        ctx.fillRect(0, 0, width, height * 0.3);
        
        // Stone walls
        ctx.fillStyle = '#3a3a3a';
        ctx.fillRect(0, height * 0.3, width, height * 0.4);
        
        // Stone floor
        ctx.fillStyle = '#2a2a2a';
        ctx.fillRect(0, height * 0.7, width, height * 0.3);
        
        // Add catacomb details
        this.addCatacombDetails(ctx, width, height);
    }

    /**
     * Generate lighthouse environment
     */
    generateLighthouseEnvironment(ctx, width, height) {
        // Stormy sky
        const skyGradient = ctx.createLinearGradient(0, 0, 0, height * 0.4);
        skyGradient.addColorStop(0, '#1a1a2a');
        skyGradient.addColorStop(0.5, '#2a2a3a');
        skyGradient.addColorStop(1, '#3a3a4a');
        ctx.fillStyle = skyGradient;
        ctx.fillRect(0, 0, width, height * 0.4);
        
        // Rough sea
        const seaGradient = ctx.createLinearGradient(0, height * 0.4, 0, height * 0.8);
        seaGradient.addColorStop(0, '#1a2a3a');
        seaGradient.addColorStop(1, '#0a1a2a');
        ctx.fillStyle = seaGradient;
        ctx.fillRect(0, height * 0.4, width, height * 0.4);
        
        // Rocky shore
        ctx.fillStyle = '#3a3a3a';
        ctx.fillRect(0, height * 0.8, width, height * 0.2);
        
        // Add lighthouse details
        this.addLighthouseDetails(ctx, width, height);
    }

    /**
     * Draw perspective walls for interior spaces
     */
    drawPerspectiveWalls(ctx, width, height, wallColor, shadowColor) {
        // Left wall
        ctx.fillStyle = wallColor;
        ctx.beginPath();
        ctx.moveTo(0, height * 0.4);
        ctx.lineTo(width * 0.3, height * 0.5);
        ctx.lineTo(width * 0.3, height * 0.6);
        ctx.lineTo(0, height * 0.6);
        ctx.closePath();
        ctx.fill();
        
        // Right wall
        ctx.beginPath();
        ctx.moveTo(width, height * 0.4);
        ctx.lineTo(width * 0.7, height * 0.5);
        ctx.lineTo(width * 0.7, height * 0.6);
        ctx.lineTo(width, height * 0.6);
        ctx.closePath();
        ctx.fill();
        
        // Add shadows
        ctx.fillStyle = shadowColor;
        ctx.fillRect(0, height * 0.4, width * 0.1, height * 0.2);
        ctx.fillRect(width * 0.9, height * 0.4, width * 0.1, height * 0.2);
    }

    /**
     * Add mansion-specific details
     */
    addMansionDetails(ctx, width, height) {
        // Windows with light
        for (let i = 0; i < 4; i++) {
            const x = (width / 5) * (i + 1);
            const y = height * 0.45;
            const windowWidth = width * 0.08;
            const windowHeight = height * 0.15;
            
            // Window frame
            ctx.fillStyle = '#1a1a1a';
            ctx.fillRect(x - windowWidth/2, y, windowWidth, windowHeight);
            
            // Dim light
            ctx.fillStyle = 'rgba(255, 200, 100, 0.3)';
            ctx.fillRect(x - windowWidth/2 + 2, y + 2, windowWidth - 4, windowHeight - 4);
        }
        
        // Chandelier shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.ellipse(width/2, height * 0.3, width * 0.1, height * 0.05, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Floor patterns
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 2;
        for (let i = 0; i < width; i += 100) {
            ctx.beginPath();
            ctx.moveTo(i, height * 0.6);
            ctx.lineTo(i, height);
            ctx.stroke();
        }
    }

    /**
     * Add cemetery-specific details
     */
    addCemeteryDetails(ctx, width, height) {
        // Tombstones
        for (let i = 0; i < 8; i++) {
            const x = Math.random() * width;
            const y = height * 0.5 + Math.random() * height * 0.3;
            const tombWidth = 20 + Math.random() * 30;
            const tombHeight = 40 + Math.random() * 60;
            
            // Tombstone
            ctx.fillStyle = '#4a4a4a';
            ctx.fillRect(x, y, tombWidth, tombHeight);
            
            // Shadow
            ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            ctx.fillRect(x + tombWidth, y + 10, 10, tombHeight - 10);
        }
        
        // Moon
        ctx.fillStyle = 'rgba(255, 255, 200, 0.8)';
        ctx.beginPath();
        ctx.arc(width * 0.8, height * 0.15, 40, 0, Math.PI * 2);
        ctx.fill();
        
        // Mist
        ctx.fillStyle = 'rgba(200, 200, 200, 0.1)';
        for (let i = 0; i < 10; i++) {
            const x = Math.random() * width;
            const y = height * 0.6 + Math.random() * height * 0.2;
            ctx.beginPath();
            ctx.arc(x, y, 50 + Math.random() * 100, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    /**
     * Add forest-specific details
     */
    addForestDetails(ctx, width, height) {
        // Tree trunks
        for (let i = 0; i < 12; i++) {
            const x = Math.random() * width;
            const trunkWidth = 20 + Math.random() * 40;
            const trunkHeight = height * 0.4 + Math.random() * height * 0.3;
            
            // Tree trunk
            ctx.fillStyle = '#2a1a0a';
            ctx.fillRect(x, height * 0.6, trunkWidth, trunkHeight);
            
            // Tree shadow
            ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
            ctx.fillRect(x + trunkWidth, height * 0.6, 8, trunkHeight);
        }
        
        // Hanging branches
        ctx.strokeStyle = 'rgba(50, 30, 10, 0.6)';
        ctx.lineWidth = 3;
        for (let i = 0; i < 20; i++) {
            const x = Math.random() * width;
            const y = Math.random() * height * 0.4;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.quadraticCurveTo(x + 20, y + 50, x + 10, y + 100);
            ctx.stroke();
        }
        
        // Mysterious lights
        ctx.fillStyle = 'rgba(100, 255, 100, 0.3)';
        for (let i = 0; i < 5; i++) {
            const x = Math.random() * width;
            const y = height * 0.4 + Math.random() * height * 0.3;
            ctx.beginPath();
            ctx.arc(x, y, 10, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    /**
     * Add church-specific details
     */
    addChurchDetails(ctx, width, height) {
        // Altar
        ctx.fillStyle = '#4a4a4a';
        ctx.fillRect(width * 0.4, height * 0.55, width * 0.2, height * 0.15);
        
        // Pews
        for (let i = 0; i < 6; i++) {
            const y = height * 0.6 + i * 20;
            ctx.fillStyle = '#3a2a1a';
            ctx.fillRect(width * 0.1, y, width * 0.8, 15);
        }
        
        // Stained glass window effect
        const colors = ['rgba(255, 0, 0, 0.3)', 'rgba(0, 0, 255, 0.3)', 'rgba(255, 255, 0, 0.3)'];
        for (let i = 0; i < 3; i++) {
            ctx.fillStyle = colors[i];
            ctx.fillRect(width * 0.45 + i * 30, height * 0.2, 25, height * 0.2);
        }
        
        // Candles
        for (let i = 0; i < 4; i++) {
            const x = width * 0.2 + i * width * 0.15;
            ctx.fillStyle = 'rgba(255, 200, 100, 0.6)';
            ctx.beginPath();
            ctx.arc(x, height * 0.5, 5, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    /**
     * Add ship-specific details
     */
    addShipDetails(ctx, width, height) {
        // Mast
        ctx.fillStyle = '#2a1a0a';
        ctx.fillRect(width * 0.5 - 5, height * 0.1, 10, height * 0.6);
        
        // Rigging
        ctx.strokeStyle = 'rgba(100, 80, 60, 0.6)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 5; i++) {
            ctx.beginPath();
            ctx.moveTo(width * 0.5, height * 0.2 + i * 50);
            ctx.lineTo(width * 0.2, height * 0.4 + i * 30);
            ctx.stroke();
            
            ctx.beginPath();
            ctx.moveTo(width * 0.5, height * 0.2 + i * 50);
            ctx.lineTo(width * 0.8, height * 0.4 + i * 30);
            ctx.stroke();
        }
        
        // Ship's wheel
        ctx.strokeStyle = '#4a3a2a';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(width * 0.7, height * 0.55, 30, 0, Math.PI * 2);
        ctx.stroke();
        
        // Waves
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 2;
        for (let i = 0; i < width; i += 50) {
            ctx.beginPath();
            ctx.moveTo(i, height * 0.4);
            ctx.quadraticCurveTo(i + 25, height * 0.35, i + 50, height * 0.4);
            ctx.stroke();
        }
    }

    /**
     * Add hut-specific details
     */
    addHutDetails(ctx, width, height) {
        // Hut structure
        ctx.fillStyle = '#3a2a1a';
        ctx.fillRect(width * 0.3, height * 0.4, width * 0.4, height * 0.3);
        
        // Roof
        ctx.fillStyle = '#2a1a0a';
        ctx.beginPath();
        ctx.moveTo(width * 0.25, height * 0.4);
        ctx.lineTo(width * 0.5, height * 0.25);
        ctx.lineTo(width * 0.75, height * 0.4);
        ctx.closePath();
        ctx.fill();
        
        // Cauldron smoke
        ctx.fillStyle = 'rgba(100, 255, 100, 0.2)';
        for (let i = 0; i < 8; i++) {
            const x = width * 0.5 + Math.sin(i) * 20;
            const y = height * 0.3 - i * 15;
            ctx.beginPath();
            ctx.arc(x, y, 10 - i, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Swamp plants
        ctx.fillStyle = 'rgba(50, 100, 50, 0.6)';
        for (let i = 0; i < 10; i++) {
            const x = Math.random() * width;
            const y = height * 0.7 + Math.random() * height * 0.2;
            ctx.fillRect(x, y, 5, 30);
        }
    }

    /**
     * Add catacomb-specific details
     */
    addCatacombDetails(ctx, width, height) {
        // Bone patterns on walls
        ctx.fillStyle = 'rgba(200, 200, 180, 0.3)';
        for (let i = 0; i < 20; i++) {
            const x = Math.random() * width;
            const y = height * 0.3 + Math.random() * height * 0.4;
            // Skull shape
            ctx.beginPath();
            ctx.arc(x, y, 8, 0, Math.PI * 2);
            ctx.fill();
            // Eye sockets
            ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
            ctx.beginPath();
            ctx.arc(x - 3, y - 2, 2, 0, Math.PI * 2);
            ctx.arc(x + 3, y - 2, 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = 'rgba(200, 200, 180, 0.3)';
        }
        
        // Torches
        for (let i = 0; i < 4; i++) {
            const x = width * 0.2 + i * width * 0.2;
            const y = height * 0.4;
            // Torch flame
            ctx.fillStyle = 'rgba(255, 150, 0, 0.8)';
            ctx.beginPath();
            ctx.arc(x, y, 8, 0, Math.PI * 2);
            ctx.fill();
            // Torch handle
            ctx.fillStyle = '#2a1a0a';
            ctx.fillRect(x - 2, y, 4, 30);
        }
        
        // Stone blocks
        ctx.strokeStyle = 'rgba(100, 100, 100, 0.3)';
        ctx.lineWidth = 1;
        for (let y = height * 0.3; y < height * 0.7; y += 40) {
            for (let x = 0; x < width; x += 80) {
                ctx.strokeRect(x, y, 80, 40);
            }
        }
    }

    /**
     * Add lighthouse-specific details
     */
    addLighthouseDetails(ctx, width, height) {
        // Lighthouse structure
        ctx.fillStyle = '#4a4a4a';
        ctx.fillRect(width * 0.45, height * 0.2, width * 0.1, height * 0.6);
        
        // Lighthouse light
        ctx.fillStyle = 'rgba(255, 255, 0, 0.8)';
        ctx.beginPath();
        ctx.arc(width * 0.5, height * 0.15, 15, 0, Math.PI * 2);
        ctx.fill();
        
        // Light beam
        ctx.fillStyle = 'rgba(255, 255, 0, 0.3)';
        ctx.beginPath();
        ctx.moveTo(width * 0.5, height * 0.15);
        ctx.lineTo(width * 0.8, height * 0.4);
        ctx.lineTo(width * 0.2, height * 0.4);
        ctx.closePath();
        ctx.fill();
        
        // Shipwrecks
        for (let i = 0; i < 3; i++) {
            const x = width * 0.1 + i * width * 0.3;
            const y = height * 0.75;
            ctx.fillStyle = '#2a1a0a';
            ctx.fillRect(x, y, 40, 20);
            // Broken mast
            ctx.fillRect(x + 15, y - 30, 3, 30);
        }
        
        // Storm clouds
        ctx.fillStyle = 'rgba(50, 50, 50, 0.6)';
        for (let i = 0; i < 8; i++) {
            const x = Math.random() * width;
            const y = Math.random() * height * 0.3;
            ctx.beginPath();
            ctx.arc(x, y, 30 + Math.random() * 50, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    /**
     * Generate generic environment fallback
     */
    generateGenericEnvironment(ctx, width, height) {
        // Basic atmospheric gradient
        const gradient = ctx.createLinearGradient(0, 0, 0, height);
        gradient.addColorStop(0, '#1a1a1a');
        gradient.addColorStop(0.5, '#2d2d2d');
        gradient.addColorStop(1, '#0a0a0a');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);
        
        // Add some atmospheric elements
        ctx.fillStyle = 'rgba(255, 0, 0, 0.1)';
        for (let i = 0; i < 20; i++) {
            const x = Math.random() * width;
            const y = Math.random() * height;
            const radius = Math.random() * 50 + 10;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    /**
     * Render panorama on canvas
     */
    renderPanorama() {
        if (!this.ctx || !this.panoramaImage) return;
        
        const canvasWidth = this.canvas.width;
        const canvasHeight = this.canvas.height;
        
        // Clear canvas
        this.ctx.clearRect(0, 0, canvasWidth, canvasHeight);
        
        // Enhanced panorama rendering with better perspective
        this.renderEnhancedPanorama(canvasWidth, canvasHeight);
        
        // Add atmospheric overlay
        this.addAtmosphericEffects();
        
        // Add dynamic lighting effects
        this.addDynamicLighting();
        
        // Add weather effects if enabled
        if (this.weatherEnabled) {
            this.addWeatherEffects();
        }
    }

    /**
     * Enhanced panorama rendering with better 360° perspective
     */
    renderEnhancedPanorama(canvasWidth, canvasHeight) {
        // Calculate field of view and perspective
        const fov = Math.PI / 2.5; // Slightly narrower for more realistic view
        const aspectRatio = canvasWidth / canvasHeight;
        
        // Normalize view angles
        const normalizedX = ((this.viewAngle.x % (Math.PI * 2)) + (Math.PI * 2)) % (Math.PI * 2);
        const normalizedY = Math.max(-Math.PI/3, Math.min(Math.PI/3, this.viewAngle.y));
        
        // Calculate source coordinates with wrapping
        const sourceX = (normalizedX / (Math.PI * 2)) * this.panoramaImage.width;
        const sourceY = ((normalizedY + Math.PI/3) / (Math.PI * 2/3)) * this.panoramaImage.height * 0.6 + this.panoramaImage.height * 0.2;
        
        // Dynamic source width based on vertical angle (perspective effect)
        const perspectiveFactor = Math.cos(normalizedY) * 0.3 + 0.7;
        const sourceWidth = this.panoramaImage.width * 0.6 * perspectiveFactor;
        const sourceHeight = this.panoramaImage.height * 0.5;
        
        // Handle wrapping at edges
        if (sourceX + sourceWidth > this.panoramaImage.width) {
            // Split rendering for wrapping
            const firstPartWidth = this.panoramaImage.width - sourceX;
            const secondPartWidth = sourceWidth - firstPartWidth;
            
            // Render first part
            this.ctx.drawImage(
                this.panoramaImage,
                sourceX, sourceY, firstPartWidth, sourceHeight,
                0, 0, (firstPartWidth / sourceWidth) * canvasWidth, canvasHeight
            );
            
            // Render wrapped part
            this.ctx.drawImage(
                this.panoramaImage,
                0, sourceY, secondPartWidth, sourceHeight,
                (firstPartWidth / sourceWidth) * canvasWidth, 0, 
                (secondPartWidth / sourceWidth) * canvasWidth, canvasHeight
            );
        } else {
            // Normal rendering
            this.ctx.drawImage(
                this.panoramaImage,
                sourceX, sourceY, sourceWidth, sourceHeight,
                0, 0, canvasWidth, canvasHeight
            );
        }
    }

    /**
     * Add dynamic lighting effects
     */
    addDynamicLighting() {
        const time = Date.now() * 0.001;
        
        // Flickering candle light effect
        const flickerIntensity = 0.1 + Math.sin(time * 3) * 0.05 + Math.sin(time * 7) * 0.03;
        
        // Create radial gradient for lighting
        const centerX = this.canvas.width / 2 + Math.sin(time * 2) * 20;
        const centerY = this.canvas.height / 2 + Math.cos(time * 1.5) * 15;
        
        const lightGradient = this.ctx.createRadialGradient(
            centerX, centerY, 0,
            centerX, centerY, Math.max(this.canvas.width, this.canvas.height) * 0.8
        );
        
        lightGradient.addColorStop(0, `rgba(255, 200, 100, ${flickerIntensity * 0.1})`);
        lightGradient.addColorStop(0.3, `rgba(255, 150, 50, ${flickerIntensity * 0.05})`);
        lightGradient.addColorStop(1, `rgba(0, 0, 0, ${0.3 - flickerIntensity * 0.1})`);
        
        this.ctx.globalCompositeOperation = 'overlay';
        this.ctx.fillStyle = lightGradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.globalCompositeOperation = 'source-over';
    }

    /**
     * Add weather effects
     */
    addWeatherEffects() {
        if (!this.weatherParticles) {
            this.initializeWeatherParticles();
        }
        
        this.updateWeatherParticles();
        this.renderWeatherParticles();
    }

    /**
     * Initialize weather particle system
     */
    initializeWeatherParticles() {
        this.weatherParticles = [];
        this.weatherType = this.getWeatherForLocation();
        
        const particleCount = this.weatherType === 'rain' ? 100 : 50;
        
        for (let i = 0; i < particleCount; i++) {
            this.weatherParticles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                speed: Math.random() * 3 + 1,
                size: Math.random() * 2 + 1,
                opacity: Math.random() * 0.5 + 0.3
            });
        }
    }

    /**
     * Get weather type based on current location
     */
    getWeatherForLocation() {
        const weatherTypes = {
            'abandoned-mansion': 'fog',
            'haunted-cemetery': 'mist',
            'dark-forest': 'rain',
            'old-church': 'fog',
            'ghost-ship': 'storm',
            'witch-hut': 'mist'
        };
        
        return weatherTypes[this.currentTour] || 'fog';
    }

    /**
     * Update weather particles
     */
    updateWeatherParticles() {
        this.weatherParticles.forEach(particle => {
            if (this.weatherType === 'rain' || this.weatherType === 'storm') {
                particle.y += particle.speed * 2;
                particle.x += Math.sin(Date.now() * 0.001 + particle.x * 0.01) * 0.5;
                
                if (particle.y > this.canvas.height) {
                    particle.y = -10;
                    particle.x = Math.random() * this.canvas.width;
                }
            } else {
                // Fog/mist particles
                particle.x += Math.sin(Date.now() * 0.001 + particle.y * 0.01) * 0.3;
                particle.y += Math.cos(Date.now() * 0.0008 + particle.x * 0.01) * 0.2;
                
                if (particle.x > this.canvas.width + 50) particle.x = -50;
                if (particle.x < -50) particle.x = this.canvas.width + 50;
                if (particle.y > this.canvas.height + 50) particle.y = -50;
                if (particle.y < -50) particle.y = this.canvas.height + 50;
            }
        });
    }

    /**
     * Render weather particles
     */
    renderWeatherParticles() {
        this.ctx.save();
        
        this.weatherParticles.forEach(particle => {
            this.ctx.globalAlpha = particle.opacity;
            
            if (this.weatherType === 'rain' || this.weatherType === 'storm') {
                // Render rain drops
                this.ctx.strokeStyle = '#87CEEB';
                this.ctx.lineWidth = particle.size;
                this.ctx.beginPath();
                this.ctx.moveTo(particle.x, particle.y);
                this.ctx.lineTo(particle.x - 2, particle.y + 10);
                this.ctx.stroke();
            } else {
                // Render fog/mist particles
                this.ctx.fillStyle = '#f0f0f0';
                this.ctx.beginPath();
                this.ctx.arc(particle.x, particle.y, particle.size * 2, 0, Math.PI * 2);
                this.ctx.fill();
            }
        });
        
        this.ctx.restore();
    }

    /**
     * Toggle weather effects
     */
    toggleWeather() {
        this.weatherEnabled = !this.weatherEnabled;
        
        if (!this.weatherEnabled) {
            this.weatherParticles = null;
        }
        
        HorrorUtils.showNotification(
            `Weather effects ${this.weatherEnabled ? 'enabled' : 'disabled'}`,
            'info',
            2000
        );
    }

    /**
     * Toggle dynamic lighting
     */
    toggleLighting() {
        this.dynamicLighting = !this.dynamicLighting;
        
        HorrorUtils.showNotification(
            `Dynamic lighting ${this.dynamicLighting ? 'enabled' : 'disabled'}`,
            'info',
            2000
        );
    }

    /**
     * Update location cards with user progress
     */
    updateLocationCards() {
        // This method updates the tour cards with user progress indicators
        // Implementation would show completion status, discovered hotspots, etc.
        if (!this.userProgress || this.userProgress.length === 0) return;
        
        this.userProgress.forEach(progress => {
            const tourCard = document.querySelector(`[onclick="startTour('${progress.contentId}')"]`);
            if (tourCard) {
                // Add progress indicator
                const progressIndicator = document.createElement('div');
                progressIndicator.className = 'tour-progress-indicator';
                progressIndicator.style.cssText = `
                    position: absolute;
                    top: 10px;
                    right: 10px;
                    background: ${progress.progress.completed ? '#00ff00' : '#ffaa00'};
                    color: #000;
                    padding: 5px 10px;
                    border-radius: 15px;
                    font-size: 0.8em;
                    font-weight: bold;
                `;
                progressIndicator.textContent = progress.progress.completed ? 'COMPLETED' : `${Math.round(progress.progress.percentage)}%`;
                
                const locationPreview = tourCard.querySelector('.location-preview');
                if (locationPreview && !locationPreview.querySelector('.tour-progress-indicator')) {
                    locationPreview.style.position = 'relative';
                    locationPreview.appendChild(progressIndicator);
                }
            }
        });
    }

    /**
     * Initialize progress tracking
     */
    initializeProgress() {
        this.tourProgress.startTime = new Date();
        this.tourProgress.hotspotsFound = 0;
        this.tourProgress.hiddenFound = 0;
        this.updateProgress();
    }
    /**
     * Add atmospheric effects to the panorama
     */
    addAtmosphericEffects() {
        // Add location-specific atmospheric effects
        this.addLocationAtmosphere();
        
        // Add fog/mist effect
        const gradient = this.ctx.createRadialGradient(
            this.canvas.width / 2, this.canvas.height / 2, 0,
            this.canvas.width / 2, this.canvas.height / 2, this.canvas.width / 2
        );
        gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0.3)');
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Add location-specific tint
        const tint = this.getLocationTint();
        this.ctx.fillStyle = tint;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    /**
     * Get location-specific color tint
     */
    getLocationTint() {
        const tints = {
            'abandoned-mansion': 'rgba(139, 69, 19, 0.1)', // Brown tint
            'haunted-cemetery': 'rgba(100, 100, 150, 0.1)', // Blue tint
            'dark-forest': 'rgba(0, 100, 0, 0.1)', // Green tint
            'old-church': 'rgba(100, 100, 100, 0.1)', // Gray tint
            'ghost-ship': 'rgba(0, 100, 150, 0.1)', // Ocean blue tint
            'witch-hut': 'rgba(100, 150, 50, 0.1)', // Swamp green tint
            'underground-catacombs': 'rgba(139, 139, 139, 0.1)', // Stone gray tint
            'haunted-lighthouse': 'rgba(255, 255, 0, 0.05)' // Light yellow tint
        };
        
        return tints[this.currentTour] || 'rgba(255, 0, 0, 0.05)';
    }

    /**
     * Add location-specific atmospheric effects
     */
    addLocationAtmosphere() {
        const time = Date.now() * 0.001;
        
        switch(this.currentTour) {
            case 'abandoned-mansion':
                this.addDustParticles(time);
                break;
            case 'haunted-cemetery':
                this.addMistEffect(time);
                break;
            case 'dark-forest':
                this.addFireflies(time);
                break;
            case 'old-church':
                this.addCandleFlicker(time);
                break;
            case 'ghost-ship':
                this.addOceanSpray(time);
                break;
            case 'witch-hut':
                this.addMagicalSparkles(time);
                break;
            case 'underground-catacombs':
                this.addTorchFlicker(time);
                break;
            case 'haunted-lighthouse':
                this.addLightBeamSweep(time);
                break;
        }
    }

    /**
     * Add floating dust particles
     */
    addDustParticles(time) {
        this.ctx.fillStyle = 'rgba(200, 180, 150, 0.3)';
        for (let i = 0; i < 15; i++) {
            const x = (Math.sin(time * 0.5 + i) * 100 + this.canvas.width / 2 + i * 50) % this.canvas.width;
            const y = (Math.cos(time * 0.3 + i) * 50 + this.canvas.height / 2 + i * 30) % this.canvas.height;
            this.ctx.beginPath();
            this.ctx.arc(x, y, 1 + Math.sin(time + i) * 0.5, 0, Math.PI * 2);
            this.ctx.fill();
        }
    }

    /**
     * Add mist effect
     */
    addMistEffect(time) {
        this.ctx.fillStyle = 'rgba(200, 200, 220, 0.1)';
        for (let i = 0; i < 8; i++) {
            const x = (Math.sin(time * 0.2 + i) * 200 + this.canvas.width / 2) % this.canvas.width;
            const y = this.canvas.height * 0.7 + Math.sin(time * 0.3 + i) * 30;
            const radius = 40 + Math.sin(time + i) * 20;
            this.ctx.beginPath();
            this.ctx.arc(x, y, radius, 0, Math.PI * 2);
            this.ctx.fill();
        }
    }

    /**
     * Add fireflies
     */
    addFireflies(time) {
        this.ctx.fillStyle = 'rgba(150, 255, 150, 0.8)';
        for (let i = 0; i < 10; i++) {
            const x = (Math.sin(time * 0.8 + i * 2) * 300 + this.canvas.width / 2) % this.canvas.width;
            const y = (Math.cos(time * 0.6 + i * 1.5) * 200 + this.canvas.height / 2) % this.canvas.height;
            const brightness = Math.sin(time * 3 + i) * 0.5 + 0.5;
            this.ctx.globalAlpha = brightness;
            this.ctx.beginPath();
            this.ctx.arc(x, y, 3, 0, Math.PI * 2);
            this.ctx.fill();
        }
        this.ctx.globalAlpha = 1;
    }

    /**
     * Add candle flicker effect
     */
    addCandleFlicker(time) {
        this.ctx.fillStyle = 'rgba(255, 200, 100, 0.4)';
        for (let i = 0; i < 6; i++) {
            const x = this.canvas.width * 0.2 + i * this.canvas.width * 0.15;
            const y = this.canvas.height * 0.5;
            const flicker = Math.sin(time * 5 + i * 2) * 0.3 + 0.7;
            this.ctx.globalAlpha = flicker;
            this.ctx.beginPath();
            this.ctx.arc(x, y, 8, 0, Math.PI * 2);
            this.ctx.fill();
        }
        this.ctx.globalAlpha = 1;
    }

    /**
     * Add ocean spray effect
     */
    addOceanSpray(time) {
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        for (let i = 0; i < 12; i++) {
            const x = (Math.sin(time * 0.7 + i) * 400 + this.canvas.width / 2) % this.canvas.width;
            const y = this.canvas.height * 0.6 + Math.sin(time * 1.2 + i) * 40;
            this.ctx.beginPath();
            this.ctx.arc(x, y, 2 + Math.sin(time + i) * 1, 0, Math.PI * 2);
            this.ctx.fill();
        }
    }

    /**
     * Add magical sparkles
     */
    addMagicalSparkles(time) {
        const colors = ['rgba(150, 255, 150, 0.6)', 'rgba(255, 150, 255, 0.6)', 'rgba(150, 150, 255, 0.6)'];
        for (let i = 0; i < 8; i++) {
            this.ctx.fillStyle = colors[i % colors.length];
            const x = (Math.sin(time * 0.9 + i * 1.3) * 250 + this.canvas.width / 2) % this.canvas.width;
            const y = (Math.cos(time * 0.7 + i * 1.1) * 150 + this.canvas.height / 2) % this.canvas.height;
            const twinkle = Math.sin(time * 4 + i) * 0.5 + 0.5;
            this.ctx.globalAlpha = twinkle;
            this.ctx.beginPath();
            this.ctx.arc(x, y, 4, 0, Math.PI * 2);
            this.ctx.fill();
        }
        this.ctx.globalAlpha = 1;
    }

    /**
     * Add torch flicker
     */
    addTorchFlicker(time) {
        this.ctx.fillStyle = 'rgba(255, 150, 0, 0.6)';
        for (let i = 0; i < 4; i++) {
            const x = this.canvas.width * 0.2 + i * this.canvas.width * 0.2;
            const y = this.canvas.height * 0.4;
            const flicker = Math.sin(time * 6 + i * 1.5) * 0.4 + 0.6;
            this.ctx.globalAlpha = flicker;
            this.ctx.beginPath();
            this.ctx.arc(x, y, 12, 0, Math.PI * 2);
            this.ctx.fill();
        }
        this.ctx.globalAlpha = 1;
    }

    /**
     * Add lighthouse beam sweep
     */
    addLightBeamSweep(time) {
        const beamAngle = time * 0.5;
        const beamX = this.canvas.width / 2 + Math.cos(beamAngle) * 300;
        const beamY = this.canvas.height / 2 + Math.sin(beamAngle) * 200;
        
        const beamGradient = this.ctx.createRadialGradient(
            this.canvas.width / 2, this.canvas.height * 0.15, 0,
            beamX, beamY, 200
        );
        beamGradient.addColorStop(0, 'rgba(255, 255, 0, 0.3)');
        beamGradient.addColorStop(1, 'rgba(255, 255, 0, 0)');
        
        this.ctx.fillStyle = beamGradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    /**
     * Setup hotspots for the tour
     */
    setupHotspots(hotspotsData) {
        this.hotspots = hotspotsData;
        this.tourProgress.totalHotspots = hotspotsData.filter(h => !h.hidden).length;
        this.tourProgress.totalHidden = hotspotsData.filter(h => h.hidden).length;
        
        const container = document.getElementById('hotspotsContainer');
        container.innerHTML = '';
        
        hotspotsData.forEach((hotspot, index) => {
            const hotspotElement = this.createHotspotElement(hotspot, index);
            container.appendChild(hotspotElement);
        });
        
        this.updateProgress();
    }

    /**
     * Create hotspot DOM element
     */
    createHotspotElement(hotspot, index) {
        const element = document.createElement('div');
        element.className = 'hotspot';
        element.style.left = (hotspot.x * 100) + '%';
        element.style.top = (hotspot.y * 100) + '%';
        element.innerHTML = `
            ${hotspot.icon || '👻'}
            <div class="hotspot-tooltip">${hotspot.title}</div>
        `;
        
        if (hotspot.hidden) {
            element.style.opacity = '0.3';
            element.style.transform = 'scale(0.8)';
        }
        
        element.addEventListener('click', () => this.activateHotspot(hotspot, index));
        
        return element;
    }

    /**
     * Activate a hotspot
     */
    async activateHotspot(hotspot, index) {
        // Mark as discovered
        if (!this.discoveredHotspots.has(hotspot.id)) {
            this.discoveredHotspots.add(hotspot.id);
            
            if (hotspot.hidden) {
                this.hiddenElements.add(hotspot.id);
                this.tourProgress.hiddenFound++;
                
                // Award bonus points for hidden elements
                if (horrorProfile.getCurrentProfile()) {
                    await horrorProfile.awardScarePoints('hidden_element_found');
                    await horrorProfile.awardExperience('hidden_element_found');
                }
                
                HorrorUtils.showNotification('Hidden element discovered! 🎯', 'achievement', 3000);
            } else {
                this.tourProgress.hotspotsFound++;
                
                // Award points for hotspot discovery
                if (horrorProfile.getCurrentProfile()) {
                    await horrorProfile.awardScarePoints('hotspot_discovered');
                    await horrorProfile.awardExperience('hotspot_discovered');
                }
            }
            
            this.updateProgress();
            this.playDiscoverySound();
        }
        
        // Show hotspot modal
        this.showHotspotModal(hotspot);
        
        // Trigger supernatural event occasionally
        if (Math.random() < 0.3) {
            this.triggerSupernaturalEvent();
        }
    }

    /**
     * Show hotspot information modal
     */
    showHotspotModal(hotspot) {
        const modal = document.getElementById('hotspotModal');
        document.getElementById('hotspotTitle').textContent = hotspot.title;
        document.getElementById('hotspotDescription').textContent = hotspot.description;
        
        // Add action buttons based on hotspot type
        const actionsContainer = document.getElementById('hotspotActions');
        actionsContainer.innerHTML = '';
        
        if (hotspot.type === 'interactive') {
            const actionBtn = document.createElement('button');
            actionBtn.className = 'control-btn';
            actionBtn.textContent = hotspot.action || 'Investigate';
            actionBtn.onclick = () => this.performHotspotAction(hotspot);
            actionsContainer.appendChild(actionBtn);
        }
        
        modal.style.display = 'block';
    }

    /**
     * Perform hotspot action
     */
    async performHotspotAction(hotspot) {
        // Close the modal first
        this.closeHotspotModal();
        
        // Perform action based on hotspot type
        switch(hotspot.id) {
            case 'hidden-door':
                this.triggerSecretPassage();
                break;
            case 'piano':
                this.playPianoSequence();
                break;
            case 'crystal-ball':
                this.showVision();
                break;
            case 'ritual-circle':
                this.activateRitualCircle();
                break;
            case 'ships-wheel':
                this.changeShipDirection();
                break;
            case 'treasure-chest':
                this.openTreasureChest();
                break;
            case 'confessional':
                this.listenToConfession();
                break;
            case 'cauldron':
                this.stirCauldron();
                break;
            case 'ancient-tomb':
                this.openSarcophagus();
                break;
            case 'bone-throne':
                this.sitOnThrone();
                break;
            case 'lighthouse-lamp':
                this.lightBeacon();
                break;
            case 'ghost-keeper':
                this.speakToKeeper();
                break;
            default:
                this.triggerGenericAction(hotspot);
        }
        
        // Award interaction points
        if (horrorProfile.getCurrentProfile()) {
            await horrorProfile.awardScarePoints('hotspot_interaction');
            await horrorProfile.awardExperience('hotspot_interaction');
        }
    }

    /**
     * Trigger secret passage opening
     */
    triggerSecretPassage() {
        HorrorUtils.showNotification('The bookshelf creaks open, revealing a dark passage...', 'info', 4000);
        this.playScareSound();
        this.shakeScreen();
        
        // Add a new hidden hotspot
        setTimeout(() => {
            this.addDynamicHotspot({
                id: 'secret-room',
                x: 0.15, y: 0.65,
                title: 'Secret Room',
                description: 'A hidden chamber filled with ancient artifacts and mysterious symbols.',
                type: 'info',
                icon: '🗝️',
                hidden: false
            });
        }, 2000);
    }

    /**
     * Play haunted piano sequence
     */
    playPianoSequence() {
        HorrorUtils.showNotification('The piano begins to play a haunting melody by itself...', 'info', 4000);
        
        // Create visual piano effect
        this.createPianoEffect();
        
        // Simulate piano notes with timing
        const melody = [
            { note: 'C', delay: 0 },
            { note: 'E', delay: 800 },
            { note: 'G', delay: 1600 },
            { note: 'C', delay: 2400 },
            { note: 'A', delay: 3200 },
            { note: 'F', delay: 4000 },
            { note: 'D', delay: 4800 }
        ];
        
        melody.forEach(({ note, delay }) => {
            setTimeout(() => {
                HorrorUtils.playSound(`piano-${note.toLowerCase()}`, 0.6);
            }, delay);
        });
        
        // Trigger supernatural event after melody
        setTimeout(() => {
            this.triggerSupernaturalEvent();
        }, 6000);
    }

    /**
     * Create piano visual effect
     */
    createPianoEffect() {
        const pianoEffect = document.createElement('div');
        pianoEffect.style.cssText = `
            position: fixed;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            width: 300px;
            height: 60px;
            background: linear-gradient(to bottom, #fff 0%, #fff 40%, #000 40%, #000 100%);
            border: 2px solid #333;
            border-radius: 5px;
            z-index: 10003;
            animation: pianoGlow 0.8s infinite alternate;
        `;
        
        document.body.appendChild(pianoEffect);
        
        // Add piano glow animation
        if (!document.getElementById('pianoAnimation')) {
            const style = document.createElement('style');
            style.id = 'pianoAnimation';
            style.textContent = `
                @keyframes pianoGlow {
                    0% { box-shadow: 0 0 10px rgba(255, 255, 255, 0.5); }
                    100% { box-shadow: 0 0 30px rgba(255, 255, 255, 0.8); }
                }
            `;
            document.head.appendChild(style);
        }
        
        setTimeout(() => pianoEffect.remove(), 6000);
    }

    /**
     * Show crystal ball vision
     */
    showVision() {
        const visions = [
            "You see a figure in white walking through the halls...",
            "The crystal shows a tragic scene from the past...",
            "Dark shadows gather around a mysterious ritual...",
            "You witness the final moments of the mansion's inhabitants...",
            "The future reveals more visitors will come to this cursed place..."
        ];
        
        const vision = visions[Math.floor(Math.random() * visions.length)];
        
        // Create vision overlay
        const visionOverlay = document.createElement('div');
        visionOverlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, rgba(0,0,0,0.9) 100%);
            z-index: 10003;
            display: flex;
            align-items: center;
            justify-content: center;
            animation: visionFade 4s ease-in-out;
        `;
        
        visionOverlay.innerHTML = `
            <div style="
                background: rgba(0,0,0,0.9);
                border: 3px solid #ff0000;
                border-radius: 15px;
                padding: 30px;
                max-width: 500px;
                text-align: center;
                color: #ff0000;
                font-family: 'Creepster', cursive;
                font-size: 1.2em;
                text-shadow: 0 0 10px #ff0000;
                animation: textGlow 2s infinite alternate;
            ">
                <h3 style="margin-top: 0;">🔮 Vision</h3>
                <p>${vision}</p>
            </div>
        `;
        
        document.body.appendChild(visionOverlay);
        
        // Add CSS animations
        if (!document.getElementById('visionAnimations')) {
            const style = document.createElement('style');
            style.id = 'visionAnimations';
            style.textContent = `
                @keyframes visionFade {
                    0%, 100% { opacity: 0; }
                    50% { opacity: 1; }
                }
                @keyframes textGlow {
                    0% { text-shadow: 0 0 10px #ff0000; }
                    100% { text-shadow: 0 0 20px #ff0000, 0 0 30px #ff0000; }
                }
            `;
            document.head.appendChild(style);
        }
        
        setTimeout(() => visionOverlay.remove(), 4000);
        this.playScareSound();
    }

    /**
     * Activate ritual circle
     */
    activateRitualCircle() {
        HorrorUtils.showNotification('The candles flicker as ancient energies awaken...', 'warning', 4000);
        
        // Create ritual effect
        const ritualEffect = document.createElement('div');
        ritualEffect.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 200px;
            height: 200px;
            border: 3px solid #ff0000;
            border-radius: 50%;
            z-index: 10003;
            pointer-events: none;
            animation: ritualSpin 3s linear infinite;
            box-shadow: 0 0 50px #ff0000, inset 0 0 50px #ff0000;
        `;
        
        document.body.appendChild(ritualEffect);
        
        // Add spinning animation
        if (!document.getElementById('ritualAnimation')) {
            const style = document.createElement('style');
            style.id = 'ritualAnimation';
            style.textContent = `
                @keyframes ritualSpin {
                    0% { transform: translate(-50%, -50%) rotate(0deg) scale(0.5); opacity: 0; }
                    50% { transform: translate(-50%, -50%) rotate(180deg) scale(1); opacity: 1; }
                    100% { transform: translate(-50%, -50%) rotate(360deg) scale(0.5); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }
        
        setTimeout(() => ritualEffect.remove(), 3000);
        this.flashScreen();
        this.playScareSound();
    }

    /**
     * Change ship direction
     */
    changeShipDirection() {
        HorrorUtils.showNotification('The ship\'s wheel turns on its own, changing course to unknown waters...', 'info', 4000);
        
        // Simulate ship movement by slightly changing the panorama view
        const originalAngle = this.viewAngle.x;
        const targetAngle = originalAngle + (Math.PI / 4);
        
        const animateShipTurn = () => {
            const steps = 60;
            let currentStep = 0;
            
            const turnInterval = setInterval(() => {
                if (currentStep < steps) {
                    this.viewAngle.x = originalAngle + ((targetAngle - originalAngle) * (currentStep / steps));
                    this.renderPanorama();
                    currentStep++;
                } else {
                    clearInterval(turnInterval);
                    this.triggerSupernaturalEvent();
                }
            }, 50);
        };
        
        setTimeout(animateShipTurn, 1000);
        HorrorUtils.playSound('ship-creak', 0.5);
    }

    /**
     * Open treasure chest
     */
    openTreasureChest() {
        HorrorUtils.showNotification('The cursed treasure chest creaks open, revealing its dark contents...', 'warning', 4000);
        
        // Create treasure effect
        const treasureEffect = document.createElement('div');
        treasureEffect.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            font-size: 4em;
            z-index: 10003;
            animation: treasureSparkle 2s ease-out;
        `;
        treasureEffect.textContent = '💰✨';
        
        document.body.appendChild(treasureEffect);
        
        if (!document.getElementById('treasureAnimation')) {
            const style = document.createElement('style');
            style.id = 'treasureAnimation';
            style.textContent = `
                @keyframes treasureSparkle {
                    0% { transform: translate(-50%, -50%) scale(0) rotate(0deg); opacity: 0; }
                    50% { transform: translate(-50%, -50%) scale(1.2) rotate(180deg); opacity: 1; }
                    100% { transform: translate(-50%, -50%) scale(1) rotate(360deg); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }
        
        setTimeout(() => treasureEffect.remove(), 2000);
        this.flashScreen();
        
        // Award bonus points for opening treasure
        setTimeout(async () => {
            if (horrorProfile.getCurrentProfile()) {
                await horrorProfile.awardScarePoints('treasure_found', { bonus: 2 });
                HorrorUtils.showNotification('Cursed treasure found! +50 Scare Points!', 'achievement', 3000);
            }
        }, 1000);
    }

    /**
     * Listen to confession
     */
    listenToConfession() {
        const confessions = [
            "Forgive me father, for I have sinned... I saw what happened that night...",
            "The voices... they won't stop whispering to me...",
            "I didn't mean to hurt anyone... but the darkness made me do it...",
            "There's something evil in this place... it feeds on our fears...",
            "I can't escape... even in death, I'm trapped here..."
        ];
        
        const confession = confessions[Math.floor(Math.random() * confessions.length)];
        
        // Create confession audio effect
        HorrorUtils.showNotification('You hear a faint whisper from within the confessional...', 'info', 2000);
        
        setTimeout(() => {
            const confessionOverlay = document.createElement('div');
            confessionOverlay.style.cssText = `
                position: fixed;
                bottom: 20px;
                left: 20px;
                right: 20px;
                background: rgba(0, 0, 0, 0.95);
                border: 2px solid #ff0000;
                border-radius: 10px;
                padding: 20px;
                color: #ccc;
                font-style: italic;
                z-index: 10003;
                animation: confessionFade 5s ease-in-out;
            `;
            confessionOverlay.innerHTML = `
                <div style="color: #ff0000; font-weight: bold; margin-bottom: 10px;">👻 Ghostly Confession:</div>
                <div>"${confession}"</div>
            `;
            
            document.body.appendChild(confessionOverlay);
            
            if (!document.getElementById('confessionAnimation')) {
                const style = document.createElement('style');
                style.id = 'confessionAnimation';
                style.textContent = `
                    @keyframes confessionFade {
                        0%, 100% { opacity: 0; transform: translateY(20px); }
                        10%, 90% { opacity: 1; transform: translateY(0); }
                    }
                `;
                document.head.appendChild(style);
            }
            
            setTimeout(() => confessionOverlay.remove(), 5000);
        }, 1500);
        
        HorrorUtils.playSound('whisper', 0.4);
    }

    /**
     * Stir cauldron
     */
    stirCauldron() {
        HorrorUtils.showNotification('The cauldron bubbles violently as you stir the mysterious brew...', 'warning', 4000);
        
        // Create bubbling effect
        const bubblingEffect = document.createElement('div');
        bubblingEffect.style.cssText = `
            position: fixed;
            bottom: 30%;
            left: 50%;
            transform: translateX(-50%);
            width: 150px;
            height: 150px;
            border-radius: 50%;
            background: radial-gradient(circle, #00ff00 0%, #006600 50%, #003300 100%);
            z-index: 10003;
            animation: cauldronBubble 3s ease-in-out;
            box-shadow: 0 0 30px #00ff00;
        `;
        
        document.body.appendChild(bubblingEffect);
        
        if (!document.getElementById('cauldronAnimation')) {
            const style = document.createElement('style');
            style.id = 'cauldronAnimation';
            style.textContent = `
                @keyframes cauldronBubble {
                    0%, 100% { transform: translateX(-50%) scale(0.8); opacity: 0; }
                    25% { transform: translateX(-50%) scale(1.2); opacity: 0.8; }
                    50% { transform: translateX(-50%) scale(1); opacity: 1; }
                    75% { transform: translateX(-50%) scale(1.1); opacity: 0.9; }
                }
            `;
            document.head.appendChild(style);
        }
        
        setTimeout(() => bubblingEffect.remove(), 3000);
        
        // Random magical effect
        const effects = [
            () => this.showVision(),
            () => this.triggerSupernaturalEvent(),
            () => this.flashScreen()
        ];
        
        const randomEffect = effects[Math.floor(Math.random() * effects.length)];
        setTimeout(randomEffect, 2000);
        
        HorrorUtils.playSound('bubbling', 0.6);
    }

    /**
     * Trigger generic action
     */
    triggerGenericAction(hotspot) {
        const actions = [
            `You examine the ${hotspot.title.toLowerCase()} closely...`,
            `The ${hotspot.title.toLowerCase()} reveals its secrets...`,
            `Something stirs as you interact with the ${hotspot.title.toLowerCase()}...`,
            `The air grows cold near the ${hotspot.title.toLowerCase()}...`
        ];
        
        const action = actions[Math.floor(Math.random() * actions.length)];
        HorrorUtils.showNotification(action, 'info', 3000);
        
        if (Math.random() < 0.4) {
            this.triggerSupernaturalEvent();
        }
    }

    /**
     * Open ancient sarcophagus
     */
    openSarcophagus() {
        HorrorUtils.showNotification('The ancient sarcophagus creaks open, releasing centuries of trapped air...', 'warning', 4000);
        
        // Create mummy emergence effect
        const mummyEffect = document.createElement('div');
        mummyEffect.style.cssText = `
            position: fixed;
            top: 30%;
            left: 50%;
            transform: translateX(-50%);
            font-size: 6em;
            z-index: 10003;
            animation: mummyRise 4s ease-out;
            text-shadow: 0 0 20px #8B4513;
        `;
        mummyEffect.textContent = '🧟‍♂️';
        
        document.body.appendChild(mummyEffect);
        
        if (!document.getElementById('mummyAnimation')) {
            const style = document.createElement('style');
            style.id = 'mummyAnimation';
            style.textContent = `
                @keyframes mummyRise {
                    0% { transform: translateX(-50%) translateY(100px) scale(0); opacity: 0; }
                    50% { transform: translateX(-50%) translateY(0) scale(1.2); opacity: 1; }
                    100% { transform: translateX(-50%) translateY(-50px) scale(1); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }
        
        setTimeout(() => mummyEffect.remove(), 4000);
        this.shakeScreen();
        HorrorUtils.playSound('mummy-groan', 0.7);
        
        // Award bonus points for disturbing the dead
        setTimeout(async () => {
            if (horrorProfile.getCurrentProfile()) {
                await horrorProfile.awardScarePoints('ancient_disturbed', { bonus: 1.5 });
            }
        }, 2000);
    }

    /**
     * Sit on the bone throne
     */
    sitOnThrone() {
        HorrorUtils.showNotification('You feel the power of ancient necromancy flowing through you...', 'warning', 4000);
        
        // Create necromantic aura effect
        const auraEffect = document.createElement('div');
        auraEffect.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: radial-gradient(circle, rgba(128,0,128,0.3) 0%, rgba(0,0,0,0.8) 100%);
            z-index: 10003;
            animation: necroAura 5s ease-in-out;
            pointer-events: none;
        `;
        
        document.body.appendChild(auraEffect);
        
        if (!document.getElementById('necroAnimation')) {
            const style = document.createElement('style');
            style.id = 'necroAnimation';
            style.textContent = `
                @keyframes necroAura {
                    0%, 100% { opacity: 0; }
                    50% { opacity: 1; }
                }
            `;
            document.head.appendChild(style);
        }
        
        setTimeout(() => auraEffect.remove(), 5000);
        
        // Temporarily grant "necromancer vision" - reveal all hidden hotspots
        this.hotspots.forEach(hotspot => {
            if (hotspot.hidden) {
                const hotspotElement = document.querySelector(`[data-hotspot-id="${hotspot.id}"]`);
                if (hotspotElement) {
                    hotspotElement.style.opacity = '1';
                    hotspotElement.style.transform = 'scale(1)';
                    hotspotElement.style.filter = 'drop-shadow(0 0 10px #8000ff)';
                }
            }
        });
        
        HorrorUtils.showNotification('The throne grants you sight beyond the veil! All hidden secrets are revealed!', 'achievement', 5000);
        HorrorUtils.playSound('necromancy', 0.6);
    }

    /**
     * Light the lighthouse beacon
     */
    lightBeacon() {
        HorrorUtils.showNotification('The cursed beacon ignites, casting its deadly light across the waters...', 'warning', 4000);
        
        // Create lighthouse beam effect
        const beamEffect = document.createElement('div');
        beamEffect.style.cssText = `
            position: fixed;
            top: 10%;
            left: 50%;
            transform: translateX(-50%);
            width: 20px;
            height: 80%;
            background: linear-gradient(to bottom, rgba(255,255,0,0.8) 0%, rgba(255,255,0,0.3) 50%, rgba(255,255,0,0) 100%);
            z-index: 10003;
            animation: lighthouseBeam 6s ease-in-out;
            transform-origin: top center;
        `;
        
        document.body.appendChild(beamEffect);
        
        if (!document.getElementById('beamAnimation')) {
            const style = document.createElement('style');
            style.id = 'beamAnimation';
            style.textContent = `
                @keyframes lighthouseBeam {
                    0% { transform: translateX(-50%) rotate(-45deg); opacity: 0; }
                    25% { transform: translateX(-50%) rotate(0deg); opacity: 1; }
                    75% { transform: translateX(-50%) rotate(45deg); opacity: 1; }
                    100% { transform: translateX(-50%) rotate(90deg); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }
        
        setTimeout(() => beamEffect.remove(), 6000);
        
        // Show ghostly ships in the distance
        setTimeout(() => {
            HorrorUtils.showNotification('Ghostly ships appear on the horizon, drawn by the cursed light...', 'info', 4000);
            this.showGhostlyFigure(); // Reuse for ghost ships
        }, 3000);
        
        HorrorUtils.playSound('lighthouse-horn', 0.8);
    }

    /**
     * Speak to the ghost keeper
     */
    speakToKeeper() {
        const keeperMessages = [
            "I've been tending this light for over a century... the ships, they never stop coming...",
            "The beacon calls to them, but I cannot stop it. I am bound to this place forever.",
            "Beware the waters below... the creatures that feed on the drowned grow stronger each night.",
            "I tried to warn them, but my voice carries only to those who are already lost.",
            "The light... it's not meant to guide ships to safety. It guides them to their doom."
        ];
        
        const message = keeperMessages[Math.floor(Math.random() * keeperMessages.length)];
        
        // Create ghostly dialogue
        const dialogueOverlay = document.createElement('div');
        dialogueOverlay.style.cssText = `
            position: fixed;
            top: 20%;
            left: 20%;
            right: 20%;
            background: rgba(0, 0, 0, 0.95);
            border: 3px solid #87CEEB;
            border-radius: 15px;
            padding: 30px;
            color: #87CEEB;
            font-family: 'Creepster', cursive;
            font-size: 1.1em;
            z-index: 10003;
            animation: ghostSpeak 6s ease-in-out;
            text-shadow: 0 0 10px #87CEEB;
        `;
        
        dialogueOverlay.innerHTML = `
            <div style="display: flex; align-items: center; margin-bottom: 15px;">
                <div style="font-size: 2em; margin-right: 15px;">👻</div>
                <div style="font-weight: bold;">The Lighthouse Keeper</div>
            </div>
            <div style="font-style: italic;">"${message}"</div>
        `;
        
        document.body.appendChild(dialogueOverlay);
        
        if (!document.getElementById('ghostSpeakAnimation')) {
            const style = document.createElement('style');
            style.id = 'ghostSpeakAnimation';
            style.textContent = `
                @keyframes ghostSpeak {
                    0%, 100% { opacity: 0; transform: translateY(20px); }
                    10%, 90% { opacity: 1; transform: translateY(0); }
                }
            `;
            document.head.appendChild(style);
        }
        
        setTimeout(() => dialogueOverlay.remove(), 6000);
        HorrorUtils.playSound('ghost-whisper', 0.5);
    }

    /**
     * Add dynamic hotspot during tour
     */
    addDynamicHotspot(hotspotData) {
        this.hotspots.push(hotspotData);
        
        const container = document.getElementById('hotspotsContainer');
        const hotspotElement = this.createHotspotElement(hotspotData, this.hotspots.length - 1);
        
        // Add data attribute for easier selection
        hotspotElement.setAttribute('data-hotspot-id', hotspotData.id);
        
        // Add with animation
        hotspotElement.style.opacity = '0';
        hotspotElement.style.transform = 'scale(0)';
        container.appendChild(hotspotElement);
        
        setTimeout(() => {
            hotspotElement.style.transition = 'all 0.5s ease';
            hotspotElement.style.opacity = '1';
            hotspotElement.style.transform = 'scale(1)';
        }, 100);
        
        HorrorUtils.showNotification('A new area has been revealed!', 'achievement', 3000);
    }
    /**
     * Handle mouse events for panorama navigation
     */
    handleMouseDown(e) {
        if (e.target.id === 'panoramaCanvas') {
            this.isDragging = true;
            this.lastMousePos = { x: e.clientX, y: e.clientY };
            this.canvas.style.cursor = 'grabbing';
        }
    }

    handleMouseMove(e) {
        if (this.isDragging) {
            const deltaX = e.clientX - this.lastMousePos.x;
            const deltaY = e.clientY - this.lastMousePos.y;
            
            this.viewAngle.x -= deltaX * 0.01;
            this.viewAngle.y = Math.max(-Math.PI/4, Math.min(Math.PI/4, this.viewAngle.y - deltaY * 0.01));
            
            this.lastMousePos = { x: e.clientX, y: e.clientY };
            this.renderPanorama();
        }
    }

    handleMouseUp(e) {
        this.isDragging = false;
        if (this.canvas) {
            this.canvas.style.cursor = 'grab';
        }
    }

    handleWheel(e) {
        if (e.target.id === 'panoramaCanvas') {
            e.preventDefault();
            // Zoom functionality could be added here
        }
    }

    /**
     * Handle touch events for mobile
     */
    handleTouchStart(e) {
        if (e.target.id === 'panoramaCanvas' && e.touches.length === 1) {
            this.isDragging = true;
            this.lastMousePos = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        }
    }

    handleTouchMove(e) {
        if (this.isDragging && e.touches.length === 1) {
            e.preventDefault();
            const deltaX = e.touches[0].clientX - this.lastMousePos.x;
            const deltaY = e.touches[0].clientY - this.lastMousePos.y;
            
            this.viewAngle.x -= deltaX * 0.01;
            this.viewAngle.y = Math.max(-Math.PI/4, Math.min(Math.PI/4, this.viewAngle.y - deltaY * 0.01));
            
            this.lastMousePos = { x: e.touches[0].clientX, y: e.touches[0].clientY };
            this.renderPanorama();
        }
    }

    handleTouchEnd(e) {
        this.isDragging = false;
    }

    /**
     * Handle keyboard navigation
     */
    handleKeyDown(e) {
        if (document.getElementById('tourViewer').style.display === 'block') {
            switch(e.key) {
                case 'Escape':
                    this.exitTour();
                    break;
                case 'ArrowLeft':
                    this.viewAngle.x -= 0.1;
                    this.renderPanorama();
                    break;
                case 'ArrowRight':
                    this.viewAngle.x += 0.1;
                    this.renderPanorama();
                    break;
                case 'ArrowUp':
                    this.viewAngle.y = Math.max(-Math.PI/4, this.viewAngle.y - 0.1);
                    this.renderPanorama();
                    break;
                case 'ArrowDown':
                    this.viewAngle.y = Math.min(Math.PI/4, this.viewAngle.y + 0.1);
                    this.renderPanorama();
                    break;
            }
        }
    }

    /**
     * Trigger supernatural events
     */
    triggerSupernaturalEvent() {
        const events = [
            () => this.flashScreen(),
            () => this.shakeScreen(),
            () => this.playScareSound(),
            () => this.showGhostlyFigure()
        ];
        
        const event = events[Math.floor(Math.random() * events.length)];
        event();
    }

    flashScreen() {
        const flash = document.createElement('div');
        flash.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(255, 255, 255, 0.8);
            z-index: 10003;
            pointer-events: none;
            animation: flashEffect 0.3s ease-out;
        `;
        
        document.body.appendChild(flash);
        setTimeout(() => flash.remove(), 300);
        
        // Add CSS animation
        if (!document.getElementById('flashAnimation')) {
            const style = document.createElement('style');
            style.id = 'flashAnimation';
            style.textContent = `
                @keyframes flashEffect {
                    0% { opacity: 0; }
                    50% { opacity: 1; }
                    100% { opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }
    }

    shakeScreen() {
        document.body.style.animation = 'shake 0.5s ease-in-out';
        setTimeout(() => {
            document.body.style.animation = '';
        }, 500);
        
        // Add shake animation if not exists
        if (!document.getElementById('shakeAnimation')) {
            const style = document.createElement('style');
            style.id = 'shakeAnimation';
            style.textContent = `
                @keyframes shake {
                    0%, 100% { transform: translateX(0); }
                    25% { transform: translateX(-5px); }
                    75% { transform: translateX(5px); }
                }
            `;
            document.head.appendChild(style);
        }
    }

    showGhostlyFigure() {
        const ghost = document.createElement('div');
        ghost.style.cssText = `
            position: fixed;
            top: 20%;
            right: -100px;
            width: 80px;
            height: 120px;
            background: rgba(255, 255, 255, 0.7);
            border-radius: 50% 50% 50% 50% / 60% 60% 40% 40%;
            z-index: 10003;
            pointer-events: none;
            animation: ghostFloat 3s ease-in-out;
        `;
        
        document.body.appendChild(ghost);
        setTimeout(() => ghost.remove(), 3000);
        
        // Add ghost animation
        if (!document.getElementById('ghostAnimation')) {
            const style = document.createElement('style');
            style.id = 'ghostAnimation';
            style.textContent = `
                @keyframes ghostFloat {
                    0% { right: -100px; opacity: 0; }
                    50% { right: 50%; opacity: 0.7; }
                    100% { right: 100%; opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }
    }
    /**
     * Update tour progress display
     */
    updateProgress() {
        const progressText = `Hotspots: ${this.tourProgress.hotspotsFound}/${this.tourProgress.totalHotspots} | Hidden: ${this.tourProgress.hiddenFound}/${this.tourProgress.totalHidden}`;
        document.getElementById('tourProgress').textContent = progressText;
        
        // Check if tour is completed
        if (this.tourProgress.hotspotsFound === this.tourProgress.totalHotspots && 
            this.tourProgress.hiddenFound === this.tourProgress.totalHidden) {
            this.completeTour();
        }
    }

    /**
     * Complete the tour
     */
    async completeTour() {
        if (this.tourProgress.completed) return;
        
        this.tourProgress.completed = true;
        
        // Award completion rewards
        if (horrorProfile.getCurrentProfile()) {
            await horrorProfile.awardScarePoints('tour_completed');
            await horrorProfile.awardExperience('tour_completed');
        }
        
        // Save tour progress
        await this.saveTourProgress();
        
        // Show completion message
        HorrorUtils.showNotification('🎉 Tour completed! All secrets discovered!', 'achievement', 5000);
        
        // Play completion sound
        this.playCompletionSound();
    }

    /**
     * Save tour progress
     */
    async saveTourProgress() {
        if (!this.userId || !this.currentTour) return;
        
        try {
            const progressData = {
                tourId: this.currentTour,
                hotspotsFound: this.tourProgress.hotspotsFound,
                hiddenFound: this.tourProgress.hiddenFound,
                completed: this.tourProgress.completed,
                completionTime: new Date(),
                discoveredHotspots: Array.from(this.discoveredHotspots),
                hiddenElements: Array.from(this.hiddenElements)
            };
            
            await horrorStorage.saveProgress(this.userId, {
                contentId: this.currentTour,
                contentType: 'tour',
                progress: {
                    percentage: ((this.tourProgress.hotspotsFound + this.tourProgress.hiddenFound) / 
                               (this.tourProgress.totalHotspots + this.tourProgress.totalHidden)) * 100,
                    completed: this.tourProgress.completed,
                    lastAccessed: new Date()
                },
                metadata: progressData
            });
            
        } catch (error) {
            console.error('Failed to save tour progress:', error);
        }
    }

    /**
     * Load user progress for all tours
     */
    async loadUserProgress() {
        if (!this.userId) return;
        
        try {
            const allProgress = await horrorStorage.getAllProgress(this.userId);
            this.userProgress = allProgress.filter(p => p.contentType === 'tour');
        } catch (error) {
            console.error('Failed to load user progress:', error);
            this.userProgress = [];
        }
    }

    /**
     * Play sounds
     */
    playAmbientSound(tourId) {
        if (!this.audioEnabled) return;
        
        const ambientSounds = {
            'abandoned-mansion': 'mansion-ambient',
            'haunted-cemetery': 'cemetery-wind',
            'dark-forest': 'forest-whispers',
            'old-church': 'church-bells',
            'ghost-ship': 'ocean-waves',
            'witch-hut': 'swamp-sounds'
        };
        
        const soundName = ambientSounds[tourId] || 'ambient';
        HorrorUtils.playSound(soundName, 0.3);
    }

    playDiscoverySound() {
        if (this.audioEnabled) {
            HorrorUtils.playSound('discovery', 0.5);
        }
    }

    playScareSound() {
        if (this.audioEnabled) {
            HorrorUtils.playSound('scare', 0.7);
        }
    }

    playCompletionSound() {
        if (this.audioEnabled) {
            HorrorUtils.playSound('completion', 0.6);
        }
    }

    /**
     * Control functions
     */
    toggleFullscreen() {
        if (!this.isFullscreen) {
            if (document.documentElement.requestFullscreen) {
                document.documentElement.requestFullscreen();
            }
            this.isFullscreen = true;
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            }
            this.isFullscreen = false;
        }
    }

    toggleAudio() {
        this.audioEnabled = !this.audioEnabled;
        const btn = document.querySelector('.control-btn');
        if (btn) {
            btn.textContent = this.audioEnabled ? '🔊 Audio' : '🔇 Audio';
        }
        
        HorrorUtils.showNotification(
            `Audio ${this.audioEnabled ? 'enabled' : 'disabled'}`,
            'info',
            2000
        );
    }

    resetView() {
        this.viewAngle = { x: 0, y: 0 };
        this.renderPanorama();
    }

    async exitTour() {
        // Save progress before exiting
        if (this.tourProgress.hotspotsFound > 0 || this.tourProgress.hiddenFound > 0) {
            await this.saveTourProgress();
        }
        
        // Hide tour viewer
        document.getElementById('tourViewer').style.display = 'none';
        
        // Reset state
        this.currentTour = null;
        this.viewAngle = { x: 0, y: 0 };
        this.discoveredHotspots.clear();
        this.hiddenElements.clear();
        this.tourProgress = {
            hotspotsFound: 0,
            hiddenFound: 0,
            totalHotspots: 0,
            totalHidden: 0,
            startTime: null,
            completed: false
        };
        
        HorrorUtils.showNotification('Tour ended', 'info', 2000);
    }

    closeHotspotModal() {
        document.getElementById('hotspotModal').style.display = 'none';
    }
}

// Global tour instance
let virtualTour = null;

// Global functions for HTML onclick handlers
function initializeToursPage() {
    virtualTour = new VirtualTour();
    virtualTour.initialize();
}

function startTour(tourId) {
    if (virtualTour) {
        virtualTour.startTour(tourId);
    }
}

function toggleFullscreen() {
    if (virtualTour) {
        virtualTour.toggleFullscreen();
    }
}

function toggleAudio() {
    if (virtualTour) {
        virtualTour.toggleAudio();
    }
}

function resetView() {
    if (virtualTour) {
        virtualTour.resetView();
    }
}

function exitTour() {
    if (virtualTour) {
        virtualTour.exitTour();
    }
}

function closeHotspotModal() {
    if (virtualTour) {
        virtualTour.closeHotspotModal();
    }
}

function toggleWeather() {
    if (virtualTour) {
        virtualTour.toggleWeather();
    }
}

function toggleLighting() {
    if (virtualTour) {
        virtualTour.toggleLighting();
    }
}

// Export for module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = VirtualTour;
}