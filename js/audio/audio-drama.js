/**
 * Audio Drama Series System
 * Handles episodic horror audio content with voice acting
 */

class AudioDramaSystem {
    constructor() {
        this.currentSeries = null;
        this.currentEpisode = null;
        this.audioElement = null;
        this.isPlaying = false;
        this.currentTime = 0;
        this.duration = 0;
        this.volume = 0.7;
        this.playbackSpeed = 1;
        this.isMuted = false;
        this.userId = null;
        this.userProgress = {};
        this.playlist = [];
        this.currentPlaylistIndex = 0;
        
        this.initializeAudioDramas();
        this.setupEventListeners();
    }

    /**
     * Initialize audio drama data
     */
    initializeAudioDramas() {
        this.seriesData = {
            'your-horror-collection': {
                id: 'your-horror-collection',
                title: 'Your Horror Collection',
                description: 'A curated collection of spine-chilling horror audio experiences that will haunt your dreams.',
                icon: '🎭',
                genre: 'Horror Collection',
                rating: 'Mature',
                totalEpisodes: 1,
                averageDuration: '15 min',
                episodes: [
                    {
                        id: 'horror-394969',
                        title: 'The Dark Symphony',
                        description: 'An immersive horror audio experience that will transport you to the depths of darkness.',
                        duration: 900, // Estimated 15 minutes - will be updated when audio loads
                        audioUrl: 'horror-394969.mp3',
                        transcript: 'Experience the terror through sound...',
                        releaseDate: '2024-01-01'
                    }
                ]
            },
            'whispers-in-the-dark': {
                id: 'whispers-in-the-dark',
                title: 'Whispers in the Dark',
                description: 'A psychological horror series following Dr. Sarah Chen as she investigates mysterious disappearances in a small town where shadows seem to move on their own.',
                icon: '🌙',
                genre: 'Psychological Horror',
                rating: 'Mature',
                totalEpisodes: 8,
                averageDuration: '25 min',
                episodes: [
                    {
                        id: 'ep1',
                        title: 'The Arrival',
                        description: 'Dr. Chen arrives in Millbrook to investigate the first disappearance.',
                        duration: 1547, // 25:47
                        audioUrl: 'horror-394969.mp3', // Using your audio file
                        transcript: 'Full transcript available...',
                        releaseDate: '2024-01-01'
                    },
                    {
                        id: 'ep2',
                        title: 'Strange Encounters',
                        description: 'Local residents share their disturbing experiences with moving shadows.',
                        duration: 1623, // 27:03
                        audioUrl: 'audio/whispers/episode-2.mp3',
                        transcript: 'Full transcript available...',
                        releaseDate: '2024-01-08'
                    },
                    {
                        id: 'ep3',
                        title: 'The Pattern Emerges',
                        description: 'Dr. Chen discovers a terrifying pattern in the disappearances.',
                        duration: 1456, // 24:16
                        audioUrl: 'audio/whispers/episode-3.mp3',
                        transcript: 'Full transcript available...',
                        releaseDate: '2024-01-15'
                    },
                    {
                        id: 'ep4',
                        title: 'Into the Shadows',
                        description: 'The investigation leads to an abandoned research facility.',
                        duration: 1789, // 29:49
                        audioUrl: 'audio/whispers/episode-4.mp3',
                        transcript: 'Full transcript available...',
                        releaseDate: '2024-01-22'
                    }
                ]
            },
            'midnight-confessions': {
                id: 'midnight-confessions',
                title: 'Midnight Confessions',
                description: 'An anthology series where strangers call a mysterious radio show to confess their darkest secrets, only to discover the host knows more than they should.',
                icon: '📻',
                genre: 'Supernatural Thriller',
                rating: 'Mature',
                totalEpisodes: 12,
                averageDuration: '20 min',
                episodes: [
                    {
                        id: 'ep1',
                        title: 'The Caller',
                        description: 'A man calls to confess a hit-and-run, but the host reveals impossible details.',
                        duration: 1234, // 20:34
                        audioUrl: 'audio/confessions/episode-1.mp3',
                        transcript: 'Full transcript available...',
                        releaseDate: '2024-02-01'
                    },
                    {
                        id: 'ep2',
                        title: 'The Witness',
                        description: 'A woman confesses to witnessing a murder that officially never happened.',
                        duration: 1189, // 19:49
                        audioUrl: 'audio/confessions/episode-2.mp3',
                        transcript: 'Full transcript available...',
                        releaseDate: '2024-02-08'
                    },
                    {
                        id: 'ep3',
                        title: 'The Collector',
                        description: 'An antique dealer confesses to stealing from the dead.',
                        duration: 1267, // 21:07
                        audioUrl: 'audio/confessions/episode-3.mp3',
                        transcript: 'Full transcript available...',
                        releaseDate: '2024-02-15'
                    }
                ]
            },
            'the-last-broadcast': {
                id: 'the-last-broadcast',
                title: 'The Last Broadcast',
                description: 'Found footage audio from a paranormal investigation team that went missing. Each episode reveals more disturbing evidence of what they encountered.',
                icon: '📡',
                genre: 'Found Footage Horror',
                rating: 'Mature',
                totalEpisodes: 6,
                averageDuration: '30 min',
                episodes: [
                    {
                        id: 'ep1',
                        title: 'Equipment Check',
                        description: 'The team prepares for their investigation of the Blackwood Estate.',
                        duration: 1823, // 30:23
                        audioUrl: 'audio/broadcast/episode-1.mp3',
                        transcript: 'Full transcript available...',
                        releaseDate: '2024-03-01'
                    },
                    {
                        id: 'ep2',
                        title: 'First Contact',
                        description: 'Strange readings and unexplained sounds begin immediately.',
                        duration: 1756, // 29:16
                        audioUrl: 'audio/broadcast/episode-2.mp3',
                        transcript: 'Full transcript available...',
                        releaseDate: '2024-03-08'
                    }
                ]
            },
            'echoes-of-the-past': {
                id: 'echoes-of-the-past',
                title: 'Echoes of the Past',
                description: 'A historian discovers that certain historical events keep repeating in modern times, with deadly consequences for those who notice the pattern.',
                icon: '⏳',
                genre: 'Historical Horror',
                rating: 'Teen',
                totalEpisodes: 10,
                averageDuration: '22 min',
                episodes: [
                    {
                        id: 'ep1',
                        title: 'The Discovery',
                        description: 'Professor Williams notices disturbing parallels in historical records.',
                        duration: 1345, // 22:25
                        audioUrl: 'audio/echoes/episode-1.mp3',
                        transcript: 'Full transcript available...',
                        releaseDate: '2024-04-01'
                    }
                ]
            }
        };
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
                this.loadUserProgress();
            }
        });

        // Audio element events
        this.setupAudioEvents();
        
        // Player control events
        this.setupPlayerControls();
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboardShortcuts(e));
    }

    /**
     * Setup audio element events
     */
    setupAudioEvents() {
        // Create audio element
        this.audioElement = new Audio();
        this.audioElement.volume = this.volume;
        
        this.audioElement.addEventListener('loadedmetadata', () => {
            this.duration = this.audioElement.duration;
            this.updateTimeDisplay();
        });
        
        this.audioElement.addEventListener('timeupdate', () => {
            this.currentTime = this.audioElement.currentTime;
            this.updateProgress();
            this.saveListeningProgress();
        });
        
        this.audioElement.addEventListener('ended', () => {
            this.handleEpisodeEnd();
        });
        
        this.audioElement.addEventListener('error', (e) => {
            console.error('Audio error:', e);
            this.handleAudioError();
        });
        
        this.audioElement.addEventListener('canplay', () => {
            this.updateTimeDisplay();
        });
    }

    /**
     * Setup player control events
     */
    setupPlayerControls() {
        // Play/Pause button
        document.getElementById('playPauseBtn').addEventListener('click', () => {
            this.togglePlayPause();
        });
        
        // Previous/Next buttons
        document.getElementById('prevBtn').addEventListener('click', () => {
            this.playPreviousEpisode();
        });
        
        document.getElementById('nextBtn').addEventListener('click', () => {
            this.playNextEpisode();
        });
        
        // Speed control
        document.getElementById('speedBtn').addEventListener('click', () => {
            this.togglePlaybackSpeed();
        });
        
        // Progress bar
        document.getElementById('progressBar').addEventListener('click', (e) => {
            this.seekToPosition(e);
        });
        
        // Volume controls
        document.getElementById('muteBtn').addEventListener('click', () => {
            this.toggleMute();
        });
        
        document.getElementById('volumeSlider').addEventListener('click', (e) => {
            this.setVolume(e);
        });
        
        // Close player
        document.getElementById('closePlayerBtn').addEventListener('click', () => {
            this.closePlayer();
        });
    }

    /**
     * Initialize the audio dramas page
     */
    async initialize() {
        try {
            // Check authentication
            const user = horrorAuth.getCurrentUser();
            if (user) {
                this.userId = user.userId;
                await this.loadUserProgress();
            }
            
            // Render series grid
            this.renderSeriesGrid();
            
        } catch (error) {
            console.error('Failed to initialize audio dramas:', error);
        }
    }

    /**
     * Render series grid
     */
    renderSeriesGrid() {
        const grid = document.getElementById('seriesGrid');
        
        grid.innerHTML = Object.values(this.seriesData).map(series => {
            const progress = this.getUserSeriesProgress(series.id);
            const completedEpisodes = progress.completedEpisodes || [];
            const currentEpisode = progress.currentEpisode || null;
            
            return `
                <div class="series-card">
                    <div class="series-header">
                        <div class="series-icon">${series.icon}</div>
                        <div class="series-info">
                            <h3>${series.title}</h3>
                            <div class="series-meta">
                                ${series.genre} • ${series.rating} • ${series.totalEpisodes} Episodes • ${series.averageDuration}
                            </div>
                            <div class="series-meta">
                                Progress: ${completedEpisodes.length}/${series.episodes.length} episodes completed
                            </div>
                        </div>
                    </div>
                    
                    <div class="series-description">
                        ${series.description}
                    </div>
                    
                    <div class="episodes-list">
                        ${series.episodes.map((episode, index) => {
                            const isCompleted = completedEpisodes.includes(episode.id);
                            const isCurrent = currentEpisode === episode.id;
                            const episodeProgress = progress.episodeProgress?.[episode.id] || 0;
                            
                            return `
                                <div class="episode-item ${isCompleted ? 'completed' : ''} ${isCurrent ? 'playing' : ''}" 
                                     onclick="audioDrama.playEpisode('${series.id}', '${episode.id}')">
                                    <div class="episode-info">
                                        <div class="episode-title">
                                            ${index + 1}. ${episode.title}
                                        </div>
                                        <div class="episode-duration">
                                            ${this.formatDuration(episode.duration)} • ${episode.description}
                                        </div>
                                    </div>
                                    <div class="episode-controls">
                                        <div class="episode-progress">
                                            <div class="progress-fill" style="width: ${episodeProgress}%"></div>
                                        </div>
                                        <button class="play-btn" onclick="event.stopPropagation(); audioDrama.playEpisode('${series.id}', '${episode.id}')">
                                            ${isCurrent && this.isPlaying ? '⏸️' : '▶️'}
                                        </button>
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
            `;
        }).join('');
    }

    /**
     * Play an episode
     */
    async playEpisode(seriesId, episodeId) {
        try {
            const series = this.seriesData[seriesId];
            const episode = series.episodes.find(ep => ep.id === episodeId);
            
            if (!episode) {
                throw new Error('Episode not found');
            }
            
            // Set current episode
            this.currentSeries = series;
            this.currentEpisode = episode;
            
            // Update playlist
            this.updatePlaylist(seriesId, episodeId);
            
            // Load audio
            await this.loadAudio(episode.audioUrl);
            
            // Show player
            this.showPlayer();
            
            // Update UI
            this.updatePlayerInfo();
            
            // Resume from saved position if available
            const progress = this.getUserEpisodeProgress(seriesId, episodeId);
            if (progress > 0 && progress < 0.95) { // Don't resume if almost finished
                this.audioElement.currentTime = (progress / 100) * this.duration;
            }
            
            // Start playing
            await this.play();
            
            // Award points for starting episode
            if (horrorProfile.getCurrentProfile()) {
                await horrorProfile.awardScarePoints('audio_episode_started');
                await horrorProfile.awardExperience('audio_episode_started');
            }
            
            // Update user progress
            await this.updateUserProgress(seriesId, episodeId);
            
        } catch (error) {
            console.error('Failed to play episode:', error);
            HorrorUtils.showNotification('Failed to load audio episode', 'error');
        }
    }

    /**
     * Load audio file
     */
    async loadAudio(audioUrl) {
        return new Promise((resolve, reject) => {
            // Check if this is your real audio file
            if (audioUrl === 'horror-394969.mp3') {
                // Load your actual audio file
                this.audioElement.src = audioUrl;
                
                // Set up event listeners for real audio
                this.audioElement.addEventListener('loadedmetadata', () => {
                    // Update duration with actual audio duration
                    this.duration = this.audioElement.duration;
                    
                    // Update the episode data with real duration
                    if (this.currentEpisode) {
                        this.currentEpisode.duration = Math.floor(this.duration);
                    }
                    
                    HorrorUtils.showNotification('Your horror audio loaded successfully! 🎭', 'success', 3000);
                    resolve();
                }, { once: true });
                
                this.audioElement.addEventListener('error', (e) => {
                    console.error('Audio loading error:', e);
                    HorrorUtils.showNotification('Audio file not found. Using demo mode.', 'warning', 4000);
                    // Fallback to synthetic audio if real file fails
                    this.createSyntheticAudio(audioUrl);
                    resolve();
                }, { once: true });
                
                // Start loading
                this.audioElement.load();
            } else {
                // For demo episodes, create synthetic audio experience
                this.createSyntheticAudio(audioUrl);
                resolve();
            }
        });
    }

    /**
     * Create synthetic audio for demo (replace with real audio loading)
     */
    createSyntheticAudio(audioUrl) {
        // Create a mock audio duration based on episode data
        const episode = this.currentEpisode;
        this.duration = episode.duration;
        
        // Simulate audio loading
        setTimeout(() => {
            this.audioElement.dispatchEvent(new Event('loadedmetadata'));
            this.audioElement.dispatchEvent(new Event('canplay'));
        }, 500);
    }

    /**
     * Play audio
     */
    async play() {
        try {
            // Check if we have a real audio file loaded
            if (this.audioElement.src && this.audioElement.src.includes('horror-394969.mp3')) {
                // Play real audio
                await this.audioElement.play();
                this.isPlaying = true;
                this.updatePlayButton();
                
                // Start real-time progress tracking
                this.startRealTimeProgress();
            } else {
                // For demo, we'll simulate playback
                this.isPlaying = true;
                this.updatePlayButton();
                this.startProgressSimulation();
            }
            
            HorrorUtils.showNotification(`Now playing: ${this.currentEpisode.title}`, 'info', 3000);
            
        } catch (error) {
            console.error('Failed to play audio:', error);
            this.isPlaying = false;
            this.updatePlayButton();
        }
    }

    /**
     * Pause audio
     */
    pause() {
        // Check if we have real audio loaded
        if (this.audioElement.src && this.audioElement.src.includes('horror-394969.mp3')) {
            this.audioElement.pause();
        }
        
        this.isPlaying = false;
        this.stopProgressSimulation();
        this.updatePlayButton();
    }

    /**
     * Toggle play/pause
     */
    togglePlayPause() {
        if (this.isPlaying) {
            this.pause();
        } else {
            this.play();
        }
    }

    /**
     * Start progress simulation (for demo)
     */
    startProgressSimulation() {
        this.progressInterval = setInterval(() => {
            if (this.isPlaying && this.currentTime < this.duration) {
                this.currentTime += 1;
                this.updateProgress();
                this.saveListeningProgress();
                
                // Simulate audio timeupdate event
                this.audioElement.dispatchEvent(new Event('timeupdate'));
                
                // Check if episode finished
                if (this.currentTime >= this.duration) {
                    this.handleEpisodeEnd();
                }
            }
        }, 1000);
    }

    /**
     * Stop progress simulation
     */
    stopProgressSimulation() {
        if (this.progressInterval) {
            clearInterval(this.progressInterval);
            this.progressInterval = null;
        }
    }

    /**
     * Start real-time progress tracking (for actual audio)
     */
    startRealTimeProgress() {
        // Clear any existing intervals
        this.stopProgressSimulation();
        
        // Set up real audio event listeners
        this.audioElement.addEventListener('timeupdate', () => {
            if (this.audioElement.currentTime !== undefined) {
                this.currentTime = this.audioElement.currentTime;
                this.updateProgress();
                this.saveListeningProgress();
            }
        });
        
        this.audioElement.addEventListener('ended', () => {
            this.handleEpisodeEnd();
        });
        
        this.audioElement.addEventListener('pause', () => {
            this.isPlaying = false;
            this.updatePlayButton();
        });
        
        this.audioElement.addEventListener('play', () => {
            this.isPlaying = true;
            this.updatePlayButton();
        });
    }

    /**
     * Handle episode end
     */
    async handleEpisodeEnd() {
        this.isPlaying = false;
        this.stopProgressSimulation();
        this.updatePlayButton();
        
        // Mark episode as completed
        await this.markEpisodeCompleted();
        
        // Award completion points
        if (horrorProfile.getCurrentProfile()) {
            await horrorProfile.awardScarePoints('audio_episode_completed');
            await horrorProfile.awardExperience('audio_episode_completed');
        }
        
        // Show completion notification
        HorrorUtils.showNotification(`Episode completed: ${this.currentEpisode.title}`, 'achievement', 4000);
        
        // Auto-play next episode after delay
        setTimeout(() => {
            this.playNextEpisode();
        }, 3000);
    }

    /**
     * Play next episode
     */
    playNextEpisode() {
        if (this.currentPlaylistIndex < this.playlist.length - 1) {
            this.currentPlaylistIndex++;
            const next = this.playlist[this.currentPlaylistIndex];
            this.playEpisode(next.seriesId, next.episodeId);
        } else {
            HorrorUtils.showNotification('End of playlist reached', 'info', 2000);
        }
    }

    /**
     * Play previous episode
     */
    playPreviousEpisode() {
        if (this.currentPlaylistIndex > 0) {
            this.currentPlaylistIndex--;
            const prev = this.playlist[this.currentPlaylistIndex];
            this.playEpisode(prev.seriesId, prev.episodeId);
        } else {
            // Restart current episode
            this.currentTime = 0;
            this.audioElement.currentTime = 0;
            this.updateProgress();
        }
    }

    /**
     * Update playlist
     */
    updatePlaylist(seriesId, episodeId) {
        const series = this.seriesData[seriesId];
        this.playlist = series.episodes.map(ep => ({
            seriesId: seriesId,
            episodeId: ep.id
        }));
        
        this.currentPlaylistIndex = this.playlist.findIndex(item => 
            item.seriesId === seriesId && item.episodeId === episodeId
        );
    }

    /**
     * Toggle playback speed
     */
    togglePlaybackSpeed() {
        const speeds = [1, 1.25, 1.5, 2, 0.75];
        const currentIndex = speeds.indexOf(this.playbackSpeed);
        const nextIndex = (currentIndex + 1) % speeds.length;
        
        this.playbackSpeed = speeds[nextIndex];
        this.audioElement.playbackRate = this.playbackSpeed;
        
        document.getElementById('speedBtn').textContent = `${this.playbackSpeed}x`;
        HorrorUtils.showNotification(`Playback speed: ${this.playbackSpeed}x`, 'info', 1500);
    }

    /**
     * Seek to position
     */
    seekToPosition(event) {
        const progressBar = event.currentTarget;
        const rect = progressBar.getBoundingClientRect();
        const percent = (event.clientX - rect.left) / rect.width;
        
        this.currentTime = percent * this.duration;
        this.audioElement.currentTime = this.currentTime;
        this.updateProgress();
    }

    /**
     * Toggle mute
     */
    toggleMute() {
        this.isMuted = !this.isMuted;
        this.audioElement.muted = this.isMuted;
        
        const muteBtn = document.getElementById('muteBtn');
        muteBtn.textContent = this.isMuted ? '🔇' : '🔊';
        
        this.updateVolumeDisplay();
    }

    /**
     * Set volume
     */
    setVolume(event) {
        const slider = event.currentTarget;
        const rect = slider.getBoundingClientRect();
        const percent = (event.clientX - rect.left) / rect.width;
        
        this.volume = Math.max(0, Math.min(1, percent));
        this.audioElement.volume = this.volume;
        this.isMuted = false;
        
        this.updateVolumeDisplay();
    }

    /**
     * Update volume display
     */
    updateVolumeDisplay() {
        const volumeFill = document.getElementById('volumeFill');
        const muteBtn = document.getElementById('muteBtn');
        
        volumeFill.style.width = this.isMuted ? '0%' : `${this.volume * 100}%`;
        muteBtn.textContent = this.isMuted ? '🔇' : '🔊';
    }

    /**
     * Update progress display
     */
    updateProgress() {
        const percent = this.duration > 0 ? (this.currentTime / this.duration) * 100 : 0;
        
        document.getElementById('progressFill').style.width = `${percent}%`;
        this.updateTimeDisplay();
    }

    /**
     * Update time display
     */
    updateTimeDisplay() {
        document.getElementById('currentTime').textContent = this.formatDuration(this.currentTime);
        document.getElementById('totalTime').textContent = this.formatDuration(this.duration);
    }

    /**
     * Update player info
     */
    updatePlayerInfo() {
        document.getElementById('currentTitle').textContent = this.currentEpisode.title;
        document.getElementById('currentSeries').textContent = this.currentSeries.title;
    }

    /**
     * Update play button
     */
    updatePlayButton() {
        const playBtn = document.getElementById('playPauseBtn');
        playBtn.textContent = this.isPlaying ? '⏸️' : '▶️';
        
        // Update episode play buttons
        this.renderSeriesGrid();
    }

    /**
     * Show player
     */
    showPlayer() {
        document.getElementById('audioPlayer').classList.add('active');
    }

    /**
     * Close player
     */
    closePlayer() {
        this.pause();
        this.stopProgressSimulation();
        document.getElementById('audioPlayer').classList.remove('active');
        
        // Save progress before closing
        this.saveListeningProgress();
    }

    /**
     * Handle keyboard shortcuts
     */
    handleKeyboardShortcuts(event) {
        if (document.getElementById('audioPlayer').classList.contains('active')) {
            switch(event.code) {
                case 'Space':
                    event.preventDefault();
                    this.togglePlayPause();
                    break;
                case 'ArrowLeft':
                    event.preventDefault();
                    this.currentTime = Math.max(0, this.currentTime - 10);
                    this.audioElement.currentTime = this.currentTime;
                    this.updateProgress();
                    break;
                case 'ArrowRight':
                    event.preventDefault();
                    this.currentTime = Math.min(this.duration, this.currentTime + 10);
                    this.audioElement.currentTime = this.currentTime;
                    this.updateProgress();
                    break;
                case 'ArrowUp':
                    event.preventDefault();
                    this.volume = Math.min(1, this.volume + 0.1);
                    this.audioElement.volume = this.volume;
                    this.updateVolumeDisplay();
                    break;
                case 'ArrowDown':
                    event.preventDefault();
                    this.volume = Math.max(0, this.volume - 0.1);
                    this.audioElement.volume = this.volume;
                    this.updateVolumeDisplay();
                    break;
            }
        }
    }

    /**
     * Handle audio error
     */
    handleAudioError() {
        HorrorUtils.showNotification('Audio playback error. Please try again.', 'error');
        this.isPlaying = false;
        this.updatePlayButton();
    }

    /**
     * Load user progress
     */
    async loadUserProgress() {
        if (!this.userId) return;
        
        try {
            const allProgress = await horrorStorage.getAllProgress(this.userId);
            this.userProgress = {};
            
            allProgress
                .filter(p => p.contentType === 'audio_drama')
                .forEach(progress => {
                    const [seriesId, episodeId] = progress.contentId.split(':');
                    
                    if (!this.userProgress[seriesId]) {
                        this.userProgress[seriesId] = {
                            completedEpisodes: [],
                            episodeProgress: {},
                            currentEpisode: null
                        };
                    }
                    
                    if (progress.progress.completed) {
                        this.userProgress[seriesId].completedEpisodes.push(episodeId);
                    } else {
                        this.userProgress[seriesId].episodeProgress[episodeId] = progress.progress.percentage;
                        if (progress.progress.percentage > 0) {
                            this.userProgress[seriesId].currentEpisode = episodeId;
                        }
                    }
                });
                
        } catch (error) {
            console.error('Failed to load user progress:', error);
            this.userProgress = {};
        }
    }

    /**
     * Get user series progress
     */
    getUserSeriesProgress(seriesId) {
        return this.userProgress[seriesId] || {
            completedEpisodes: [],
            episodeProgress: {},
            currentEpisode: null
        };
    }

    /**
     * Get user episode progress
     */
    getUserEpisodeProgress(seriesId, episodeId) {
        const seriesProgress = this.getUserSeriesProgress(seriesId);
        return seriesProgress.episodeProgress[episodeId] || 0;
    }

    /**
     * Save listening progress
     */
    async saveListeningProgress() {
        if (!this.userId || !this.currentSeries || !this.currentEpisode) return;
        
        try {
            const progressPercent = this.duration > 0 ? (this.currentTime / this.duration) * 100 : 0;
            const contentId = `${this.currentSeries.id}:${this.currentEpisode.id}`;
            
            await horrorStorage.saveProgress(this.userId, {
                contentId: contentId,
                contentType: 'audio_drama',
                progress: {
                    percentage: progressPercent,
                    completed: progressPercent >= 95, // Consider 95% as completed
                    lastAccessed: new Date(),
                    currentTime: this.currentTime,
                    duration: this.duration
                },
                metadata: {
                    seriesTitle: this.currentSeries.title,
                    episodeTitle: this.currentEpisode.title,
                    listeningTime: this.currentTime
                }
            });
            
        } catch (error) {
            console.error('Failed to save listening progress:', error);
        }
    }

    /**
     * Mark episode as completed
     */
    async markEpisodeCompleted() {
        if (!this.userId || !this.currentSeries || !this.currentEpisode) return;
        
        try {
            const contentId = `${this.currentSeries.id}:${this.currentEpisode.id}`;
            
            await horrorStorage.saveProgress(this.userId, {
                contentId: contentId,
                contentType: 'audio_drama',
                progress: {
                    percentage: 100,
                    completed: true,
                    lastAccessed: new Date(),
                    completedAt: new Date()
                },
                metadata: {
                    seriesTitle: this.currentSeries.title,
                    episodeTitle: this.currentEpisode.title,
                    totalListeningTime: this.duration
                }
            });
            
            // Update local progress
            if (!this.userProgress[this.currentSeries.id]) {
                this.userProgress[this.currentSeries.id] = {
                    completedEpisodes: [],
                    episodeProgress: {},
                    currentEpisode: null
                };
            }
            
            if (!this.userProgress[this.currentSeries.id].completedEpisodes.includes(this.currentEpisode.id)) {
                this.userProgress[this.currentSeries.id].completedEpisodes.push(this.currentEpisode.id);
            }
            
            // Check if series is completed
            const series = this.currentSeries;
            const completedCount = this.userProgress[series.id].completedEpisodes.length;
            
            if (completedCount === series.episodes.length) {
                // Award series completion bonus
                if (horrorProfile.getCurrentProfile()) {
                    await horrorProfile.awardScarePoints('audio_series_completed');
                    await horrorProfile.awardExperience('audio_series_completed');
                }
                
                HorrorUtils.showNotification(`🎉 Series completed: ${series.title}!`, 'achievement', 5000);
            }
            
        } catch (error) {
            console.error('Failed to mark episode as completed:', error);
        }
    }

    /**
     * Update user progress tracking
     */
    async updateUserProgress(seriesId, episodeId) {
        if (!this.userId) return;
        
        try {
            // Update current episode
            if (!this.userProgress[seriesId]) {
                this.userProgress[seriesId] = {
                    completedEpisodes: [],
                    episodeProgress: {},
                    currentEpisode: null
                };
            }
            
            this.userProgress[seriesId].currentEpisode = episodeId;
            
        } catch (error) {
            console.error('Failed to update user progress:', error);
        }
    }

    /**
     * Format duration in seconds to MM:SS
     */
    formatDuration(seconds) {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = Math.floor(seconds % 60);
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    }
}

// Global audio drama instance
let audioDrama = null;

// Global functions for HTML onclick handlers
function initializeAudioDramas() {
    audioDrama = new AudioDramaSystem();
    audioDrama.initialize();
}

// Export for module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AudioDramaSystem;
}