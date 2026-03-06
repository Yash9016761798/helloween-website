/**
 * Horror Achievement System
 * Manages badges, achievements, and rewards for user activities
 */

class HorrorAchievementSystem {
    constructor() {
        this.achievements = [];
        this.userAchievements = new Set();
        this.userId = null;
        this.achievementDefinitions = {};
        
        this.initializeAchievements();
        this.setupEventListeners();
    }

    /**
     * Initialize achievement definitions
     */
    initializeAchievements() {
        this.achievementDefinitions = {
            // Story Reading Achievements
            'first_story': {
                id: 'first_story',
                name: 'First Steps into Darkness',
                description: 'Read your first horror story',
                icon: '📖',
                category: 'scholar',
                rarity: 'common',
                points: 10,
                requirements: {
                    type: 'story_read',
                    count: 1
                }
            },
            'story_enthusiast': {
                id: 'story_enthusiast',
                name: 'Story Enthusiast',
                description: 'Read 5 horror stories',
                icon: '📚',
                category: 'scholar',
                rarity: 'common',
                points: 25,
                requirements: {
                    type: 'story_completed',
                    count: 5
                }
            },
            'story_master': {
                id: 'story_master',
                name: 'Master of Horror Literature',
                description: 'Read 25 horror stories',
                icon: '🎓',
                category: 'scholar',
                rarity: 'rare',
                points: 100,
                requirements: {
                    type: 'story_completed',
                    count: 25
                }
            },
            'night_owl': {
                id: 'night_owl',
                name: 'Night Owl',
                description: 'Read stories between midnight and 3 AM',
                icon: '🦉',
                category: 'special',
                rarity: 'uncommon',
                points: 50,
                requirements: {
                    type: 'story_read_time',
                    timeRange: [0, 3] // Hours 0-3 (midnight to 3 AM)
                }
            },
            'speed_reader': {
                id: 'speed_reader',
                name: 'Speed Reader',
                description: 'Complete a story in under 5 minutes',
                icon: '⚡',
                category: 'special',
                rarity: 'uncommon',
                points: 30,
                requirements: {
                    type: 'story_completed_fast',
                    maxTime: 300 // 5 minutes in seconds
                }
            },

            // Virtual Tour Achievements
            'explorer': {
                id: 'explorer',
                name: 'Paranormal Explorer',
                description: 'Complete your first virtual tour',
                icon: '🗺️',
                category: 'explorer',
                rarity: 'common',
                points: 20,
                requirements: {
                    type: 'tour_completed',
                    count: 1
                }
            },
            'tour_guide': {
                id: 'tour_guide',
                name: 'Supernatural Tour Guide',
                description: 'Complete all 6 virtual tours',
                icon: '👻',
                category: 'explorer',
                rarity: 'rare',
                points: 150,
                requirements: {
                    type: 'tour_completed',
                    count: 6
                }
            },
            'hidden_seeker': {
                id: 'hidden_seeker',
                name: 'Hidden Seeker',
                description: 'Discover 10 hidden elements in tours',
                icon: '🔍',
                category: 'explorer',
                rarity: 'uncommon',
                points: 75,
                requirements: {
                    type: 'hidden_element_found',
                    count: 10
                }
            },
            'completionist': {
                id: 'completionist',
                name: 'The Completionist',
                description: 'Find all hotspots and hidden elements in a single tour',
                icon: '⭐',
                category: 'explorer',
                rarity: 'epic',
                points: 200,
                requirements: {
                    type: 'tour_perfect_completion',
                    count: 1
                }
            },

            // Séance Achievements
            'spirit_talker': {
                id: 'spirit_talker',
                name: 'Spirit Talker',
                description: 'Participate in your first séance',
                icon: '🔮',
                category: 'social',
                rarity: 'common',
                points: 15,
                requirements: {
                    type: 'seance_participated',
                    count: 1
                }
            },
            'medium': {
                id: 'medium',
                name: 'Experienced Medium',
                description: 'Participate in 10 séances',
                icon: '👁️',
                category: 'social',
                rarity: 'uncommon',
                points: 80,
                requirements: {
                    type: 'seance_participated',
                    count: 10
                }
            },
            'spirit_whisperer': {
                id: 'spirit_whisperer',
                name: 'Spirit Whisperer',
                description: 'Have conversations with 5 different spirits',
                icon: '👻',
                category: 'social',
                rarity: 'rare',
                points: 120,
                requirements: {
                    type: 'unique_spirits_contacted',
                    count: 5
                }
            },

            // Audio Drama Achievements
            'podcast_listener': {
                id: 'podcast_listener',
                name: 'Horror Podcast Listener',
                description: 'Listen to your first audio drama episode',
                icon: '🎧',
                category: 'collector',
                rarity: 'common',
                points: 10,
                requirements: {
                    type: 'audio_episode_completed',
                    count: 1
                }
            },
            'binge_listener': {
                id: 'binge_listener',
                name: 'Binge Listener',
                description: 'Complete an entire audio drama series',
                icon: '📻',
                category: 'collector',
                rarity: 'uncommon',
                points: 60,
                requirements: {
                    type: 'audio_series_completed',
                    count: 1
                }
            },
            'audio_connoisseur': {
                id: 'audio_connoisseur',
                name: 'Audio Horror Connoisseur',
                description: 'Complete 3 different audio drama series',
                icon: '🎭',
                category: 'collector',
                rarity: 'rare',
                points: 180,
                requirements: {
                    type: 'audio_series_completed',
                    count: 3
                }
            },

            // Point Collection Achievements
            'collector': {
                id: 'collector',
                name: 'Scare Point Collector',
                description: 'Earn 1,000 scare points',
                icon: '💰',
                category: 'collector',
                rarity: 'uncommon',
                points: 50,
                requirements: {
                    type: 'scare_points_earned',
                    count: 1000
                }
            },
            'hoarder': {
                id: 'hoarder',
                name: 'Point Hoarder',
                description: 'Earn 10,000 scare points',
                icon: '💎',
                category: 'collector',
                rarity: 'epic',
                points: 250,
                requirements: {
                    type: 'scare_points_earned',
                    count: 10000
                }
            },

            // Level Achievements
            'novice': {
                id: 'novice',
                name: 'Horror Novice',
                description: 'Reach horror level 5',
                icon: '🌟',
                category: 'master',
                rarity: 'common',
                points: 25,
                requirements: {
                    type: 'horror_level',
                    level: 5
                }
            },
            'adept': {
                id: 'adept',
                name: 'Horror Adept',
                description: 'Reach horror level 10',
                icon: '⭐',
                category: 'master',
                rarity: 'uncommon',
                points: 75,
                requirements: {
                    type: 'horror_level',
                    level: 10
                }
            },
            'horror_expert': {
                id: 'horror_expert',
                name: 'Horror Expert',
                description: 'Reach horror level 20',
                icon: '👑',
                category: 'master',
                rarity: 'rare',
                points: 200,
                requirements: {
                    type: 'horror_level',
                    level: 20
                }
            },
            'horror_legend': {
                id: 'horror_legend',
                name: 'Horror Legend',
                description: 'Reach the maximum horror level (50)',
                icon: '🏆',
                category: 'master',
                rarity: 'legendary',
                points: 500,
                requirements: {
                    type: 'horror_level',
                    level: 50
                }
            },

            // Special Achievements
            'early_adopter': {
                id: 'early_adopter',
                name: 'Early Adopter',
                description: 'Join the horror community in its first month',
                icon: '🎯',
                category: 'special',
                rarity: 'rare',
                points: 100,
                requirements: {
                    type: 'registration_date',
                    before: '2024-02-01'
                }
            },
            'daily_visitor': {
                id: 'daily_visitor',
                name: 'Daily Visitor',
                description: 'Visit the site for 7 consecutive days',
                icon: '📅',
                category: 'special',
                rarity: 'uncommon',
                points: 40,
                requirements: {
                    type: 'consecutive_days',
                    count: 7
                }
            },
            'dedicated_fan': {
                id: 'dedicated_fan',
                name: 'Dedicated Fan',
                description: 'Visit the site for 30 consecutive days',
                icon: '🔥',
                category: 'special',
                rarity: 'epic',
                points: 150,
                requirements: {
                    type: 'consecutive_days',
                    count: 30
                }
            },

            // Survival Achievements
            'survivor': {
                id: 'survivor',
                name: 'Survivor',
                description: 'Complete all available horror content',
                icon: '💀',
                category: 'survivor',
                rarity: 'legendary',
                points: 1000,
                requirements: {
                    type: 'all_content_completed',
                    count: 1
                }
            },
            'fearless': {
                id: 'fearless',
                name: 'Fearless',
                description: 'Complete content during the witching hour (3-4 AM)',
                icon: '🌙',
                category: 'survivor',
                rarity: 'rare',
                points: 100,
                requirements: {
                    type: 'witching_hour_activity',
                    count: 5
                }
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
                this.loadUserAchievements();
            }
        });

        // Listen for various activities that might trigger achievements
        document.addEventListener('horrorActivityCompleted', (event) => {
            this.checkAchievements(event.detail);
        });

        document.addEventListener('horrorLevelUp', (event) => {
            this.checkLevelAchievements(event.detail.newLevel);
        });

        document.addEventListener('horrorPointsEarned', (event) => {
            this.checkPointAchievements(event.detail);
        });
    }

    /**
     * Initialize achievement system
     */
    async initialize() {
        try {
            const user = horrorAuth.getCurrentUser();
            if (user) {
                this.userId = user.userId;
                await this.loadUserAchievements();
            }
        } catch (error) {
            console.error('Failed to initialize achievement system:', error);
        }
    }

    /**
     * Load user achievements from storage
     */
    async loadUserAchievements() {
        if (!this.userId) return;

        try {
            this.achievements = await horrorStorage.getAchievements(this.userId);
            this.userAchievements = new Set(this.achievements.map(a => a.badgeId));
        } catch (error) {
            console.error('Failed to load user achievements:', error);
            this.achievements = [];
            this.userAchievements = new Set();
        }
    }

    /**
     * Check for new achievements based on activity
     */
    async checkAchievements(activityData) {
        const { type, data = {} } = activityData;
        
        for (const [achievementId, achievement] of Object.entries(this.achievementDefinitions)) {
            if (this.userAchievements.has(achievementId)) {
                continue; // Already unlocked
            }

            if (await this.checkAchievementRequirements(achievement, type, data)) {
                await this.unlockAchievement(achievementId);
            }
        }
    }

    /**
     * Check if achievement requirements are met
     */
    async checkAchievementRequirements(achievement, activityType, activityData) {
        const req = achievement.requirements;

        switch (req.type) {
            case 'story_read':
            case 'story_completed':
                return await this.checkCountRequirement('story', req.count, activityType === req.type);

            case 'tour_completed':
                return await this.checkCountRequirement('tour', req.count, activityType === req.type);

            case 'hidden_element_found':
                return await this.checkCountRequirement('hidden_element', req.count, activityType === req.type);

            case 'seance_participated':
                return await this.checkCountRequirement('seance', req.count, activityType === req.type);

            case 'audio_episode_completed':
                return await this.checkCountRequirement('audio_episode', req.count, activityType === req.type);

            case 'audio_series_completed':
                return await this.checkCountRequirement('audio_series', req.count, activityType === req.type);

            case 'scare_points_earned':
                return await this.checkPointsRequirement(req.count);

            case 'horror_level':
                return await this.checkLevelRequirement(req.level);

            case 'story_read_time':
                return this.checkTimeRequirement(req.timeRange, activityType === 'story_read');

            case 'story_completed_fast':
                return this.checkFastCompletionRequirement(req.maxTime, activityType, activityData);

            case 'tour_perfect_completion':
                return this.checkPerfectTourRequirement(activityType, activityData);

            case 'unique_spirits_contacted':
                return await this.checkUniqueSpiritsRequirement(req.count);

            case 'consecutive_days':
                return await this.checkConsecutiveDaysRequirement(req.count);

            case 'registration_date':
                return this.checkRegistrationDateRequirement(req.before);

            case 'witching_hour_activity':
                return await this.checkWitchingHourRequirement(req.count, activityType);

            case 'all_content_completed':
                return await this.checkAllContentCompletedRequirement();

            default:
                return false;
        }
    }

    /**
     * Check count-based requirements
     */
    async checkCountRequirement(contentType, requiredCount, isCurrentActivity) {
        if (!this.userId) return false;

        try {
            const allProgress = await horrorStorage.getAllProgress(this.userId);
            let count = 0;

            switch (contentType) {
                case 'story':
                    count = allProgress.filter(p => p.contentType === 'story' && p.progress.completed).length;
                    break;
                case 'tour':
                    count = allProgress.filter(p => p.contentType === 'tour' && p.progress.completed).length;
                    break;
                case 'seance':
                    count = allProgress.filter(p => p.contentType === 'seance').length;
                    break;
                case 'audio_episode':
                    count = allProgress.filter(p => p.contentType === 'audio_drama' && p.progress.completed).length;
                    break;
                case 'audio_series':
                    // Count completed series by grouping episodes
                    const seriesProgress = {};
                    allProgress
                        .filter(p => p.contentType === 'audio_drama' && p.progress.completed)
                        .forEach(p => {
                            const [seriesId] = p.contentId.split(':');
                            seriesProgress[seriesId] = (seriesProgress[seriesId] || 0) + 1;
                        });
                    
                    // Check which series are completed (assuming 4+ episodes per series)
                    count = Object.values(seriesProgress).filter(episodeCount => episodeCount >= 3).length;
                    break;
                case 'hidden_element':
                    count = allProgress.reduce((total, p) => {
                        return total + (p.metadata?.hiddenElementsFound || 0);
                    }, 0);
                    break;
            }

            return count >= requiredCount;
        } catch (error) {
            console.error('Failed to check count requirement:', error);
            return false;
        }
    }

    /**
     * Check points requirement
     */
    async checkPointsRequirement(requiredPoints) {
        if (!this.userId) return false;

        try {
            const profile = horrorProfile.getCurrentProfile();
            return profile && (profile.statistics.totalPointsEarned || 0) >= requiredPoints;
        } catch (error) {
            console.error('Failed to check points requirement:', error);
            return false;
        }
    }

    /**
     * Check level requirement
     */
    async checkLevelRequirement(requiredLevel) {
        if (!this.userId) return false;

        try {
            const profile = horrorProfile.getCurrentProfile();
            if (!profile) return false;

            const currentLevel = HorrorUtils.getHorrorLevel(profile.statistics.experience || 0);
            return currentLevel.level >= requiredLevel;
        } catch (error) {
            console.error('Failed to check level requirement:', error);
            return false;
        }
    }

    /**
     * Check time-based requirements
     */
    checkTimeRequirement(timeRange, isCurrentActivity) {
        if (!isCurrentActivity) return false;

        const now = new Date();
        const hour = now.getHours();
        return hour >= timeRange[0] && hour <= timeRange[1];
    }

    /**
     * Check fast completion requirement
     */
    checkFastCompletionRequirement(maxTime, activityType, activityData) {
        return activityType === 'story_completed' && 
               activityData.completionTime && 
               activityData.completionTime <= maxTime;
    }

    /**
     * Check perfect tour completion
     */
    checkPerfectTourRequirement(activityType, activityData) {
        return activityType === 'tour_completed' && 
               activityData.perfectCompletion === true;
    }

    /**
     * Check unique spirits contacted
     */
    async checkUniqueSpiritsRequirement(requiredCount) {
        if (!this.userId) return false;

        try {
            const conversations = await horrorStorage.getConversations(this.userId);
            const uniqueSpirits = new Set(conversations.map(c => c.spiritId));
            return uniqueSpirits.size >= requiredCount;
        } catch (error) {
            console.error('Failed to check unique spirits requirement:', error);
            return false;
        }
    }

    /**
     * Check consecutive days requirement
     */
    async checkConsecutiveDaysRequirement(requiredDays) {
        if (!this.userId) return false;

        try {
            const profile = horrorProfile.getCurrentProfile();
            if (!profile) return false;

            // This would need to be tracked in user statistics
            const consecutiveDays = profile.statistics.consecutiveDays || 0;
            return consecutiveDays >= requiredDays;
        } catch (error) {
            console.error('Failed to check consecutive days requirement:', error);
            return false;
        }
    }

    /**
     * Check registration date requirement
     */
    checkRegistrationDateRequirement(beforeDate) {
        const profile = horrorProfile.getCurrentProfile();
        if (!profile) return false;

        const registrationDate = new Date(profile.createdAt);
        const cutoffDate = new Date(beforeDate);
        return registrationDate < cutoffDate;
    }

    /**
     * Check witching hour activity requirement
     */
    async checkWitchingHourRequirement(requiredCount, activityType) {
        if (!this.userId) return false;

        try {
            const profile = horrorProfile.getCurrentProfile();
            if (!profile) return false;

            // This would need to be tracked in user statistics
            const witchingHourActivities = profile.statistics.witchingHourActivities || 0;
            
            // Check if current activity is during witching hour
            const now = new Date();
            const hour = now.getHours();
            const isWitchingHour = hour >= 3 && hour <= 4;
            
            if (isWitchingHour && ['story_completed', 'tour_completed', 'seance_completed'].includes(activityType)) {
                // Increment counter (this should be done in the profile system)
                return witchingHourActivities + 1 >= requiredCount;
            }
            
            return witchingHourActivities >= requiredCount;
        } catch (error) {
            console.error('Failed to check witching hour requirement:', error);
            return false;
        }
    }

    /**
     * Check all content completed requirement
     */
    async checkAllContentCompletedRequirement() {
        if (!this.userId) return false;

        try {
            const allProgress = await horrorStorage.getAllProgress(this.userId);
            
            // Define expected content counts (this should be dynamic based on available content)
            const expectedCounts = {
                stories: 10, // Assuming 10 stories available
                tours: 6,    // 6 virtual tours
                audioSeries: 4, // 4 audio drama series
                seances: 5   // Assuming 5 different séance experiences
            };
            
            const completedStories = allProgress.filter(p => p.contentType === 'story' && p.progress.completed).length;
            const completedTours = allProgress.filter(p => p.contentType === 'tour' && p.progress.completed).length;
            
            // Count completed audio series
            const seriesProgress = {};
            allProgress
                .filter(p => p.contentType === 'audio_drama' && p.progress.completed)
                .forEach(p => {
                    const [seriesId] = p.contentId.split(':');
                    seriesProgress[seriesId] = (seriesProgress[seriesId] || 0) + 1;
                });
            const completedAudioSeries = Object.values(seriesProgress).filter(count => count >= 3).length;
            
            const completedSeances = allProgress.filter(p => p.contentType === 'seance').length;
            
            return completedStories >= expectedCounts.stories &&
                   completedTours >= expectedCounts.tours &&
                   completedAudioSeries >= expectedCounts.audioSeries &&
                   completedSeances >= expectedCounts.seances;
        } catch (error) {
            console.error('Failed to check all content completed requirement:', error);
            return false;
        }
    }

    /**
     * Unlock an achievement
     */
    async unlockAchievement(achievementId) {
        if (this.userAchievements.has(achievementId)) {
            return; // Already unlocked
        }

        try {
            const achievement = this.achievementDefinitions[achievementId];
            if (!achievement) return;

            const achievementData = {
                badgeId: achievementId,
                name: achievement.name,
                description: achievement.description,
                icon: achievement.icon,
                category: achievement.category,
                rarity: achievement.rarity,
                points: achievement.points,
                unlockedAt: new Date().toISOString()
            };

            // Save to storage
            await horrorStorage.saveAchievement(this.userId, achievementData);

            // Update local state
            this.achievements.push(achievementData);
            this.userAchievements.add(achievementId);

            // Award points
            if (horrorProfile.getCurrentProfile()) {
                await horrorProfile.awardScarePoints('achievement_unlocked', { points: achievement.points });
                await horrorProfile.awardExperience('achievement_unlocked', { points: achievement.points });
            }

            // Show notification
            this.showAchievementNotification(achievementData);

            // Dispatch event
            document.dispatchEvent(new CustomEvent('horrorAchievementUnlocked', {
                detail: { achievement: achievementData }
            }));

        } catch (error) {
            console.error('Failed to unlock achievement:', error);
        }
    }

    /**
     * Show achievement notification
     */
    showAchievementNotification(achievement) {
        const notification = document.createElement('div');
        notification.className = `achievement-notification rarity-${achievement.rarity}`;
        notification.innerHTML = `
            <div class="achievement-content">
                <div class="achievement-icon">${achievement.icon}</div>
                <div class="achievement-text">
                    <div class="achievement-title">Achievement Unlocked!</div>
                    <div class="achievement-name">${achievement.name}</div>
                    <div class="achievement-desc">${achievement.description}</div>
                    <div class="achievement-points">+${achievement.points} Scare Points</div>
                </div>
            </div>
        `;

        // Add styles if not already present
        if (!document.getElementById('achievementStyles')) {
            const styles = document.createElement('style');
            styles.id = 'achievementStyles';
            styles.textContent = `
                .achievement-notification {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    background: rgba(0, 0, 0, 0.95);
                    border: 3px solid #ff0000;
                    border-radius: 15px;
                    padding: 20px;
                    max-width: 350px;
                    z-index: 10000;
                    animation: achievementSlideIn 0.5s ease-out, achievementSlideOut 0.5s ease-in 4.5s;
                    box-shadow: 0 0 30px rgba(255, 0, 0, 0.5);
                }
                
                .achievement-notification.rarity-uncommon { border-color: #00ff00; box-shadow: 0 0 30px rgba(0, 255, 0, 0.5); }
                .achievement-notification.rarity-rare { border-color: #0080ff; box-shadow: 0 0 30px rgba(0, 128, 255, 0.5); }
                .achievement-notification.rarity-epic { border-color: #8000ff; box-shadow: 0 0 30px rgba(128, 0, 255, 0.5); }
                .achievement-notification.rarity-legendary { border-color: #ffaa00; box-shadow: 0 0 30px rgba(255, 170, 0, 0.5); }
                
                .achievement-content {
                    display: flex;
                    align-items: center;
                    gap: 15px;
                }
                
                .achievement-icon {
                    font-size: 3em;
                    text-shadow: 0 0 15px currentColor;
                }
                
                .achievement-text {
                    flex: 1;
                }
                
                .achievement-title {
                    color: #ff0000;
                    font-weight: bold;
                    font-size: 1.1em;
                    margin-bottom: 5px;
                }
                
                .achievement-name {
                    color: #fff;
                    font-weight: bold;
                    font-size: 1.2em;
                    margin-bottom: 5px;
                }
                
                .achievement-desc {
                    color: #ccc;
                    font-size: 0.9em;
                    margin-bottom: 8px;
                }
                
                .achievement-points {
                    color: #ffff00;
                    font-weight: bold;
                    font-size: 0.9em;
                }
                
                @keyframes achievementSlideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                
                @keyframes achievementSlideOut {
                    from { transform: translateX(0); opacity: 1; }
                    to { transform: translateX(100%); opacity: 0; }
                }
            `;
            document.head.appendChild(styles);
        }

        document.body.appendChild(notification);

        // Play achievement sound
        HorrorUtils.playSound('achievement', 0.8);

        // Remove notification after animation
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 5000);
    }

    /**
     * Get user achievements
     */
    getUserAchievements() {
        return this.achievements;
    }

    /**
     * Get achievement by ID
     */
    getAchievement(achievementId) {
        return this.achievementDefinitions[achievementId];
    }

    /**
     * Check if user has achievement
     */
    hasAchievement(achievementId) {
        return this.userAchievements.has(achievementId);
    }

    /**
     * Get achievements by category
     */
    getAchievementsByCategory(category) {
        return Object.values(this.achievementDefinitions).filter(a => a.category === category);
    }

    /**
     * Get achievements by rarity
     */
    getAchievementsByRarity(rarity) {
        return Object.values(this.achievementDefinitions).filter(a => a.rarity === rarity);
    }

    /**
     * Get achievement progress for display
     */
    async getAchievementProgress() {
        const progress = {};
        
        for (const [id, achievement] of Object.entries(this.achievementDefinitions)) {
            if (this.userAchievements.has(id)) {
                progress[id] = { completed: true, progress: 100 };
            } else {
                // Calculate progress towards achievement
                const currentProgress = await this.calculateAchievementProgress(achievement);
                progress[id] = { completed: false, progress: currentProgress };
            }
        }
        
        return progress;
    }

    /**
     * Calculate progress towards an achievement
     */
    async calculateAchievementProgress(achievement) {
        const req = achievement.requirements;
        
        try {
            switch (req.type) {
                case 'story_completed':
                case 'tour_completed':
                case 'seance_participated':
                case 'audio_episode_completed':
                case 'audio_series_completed':
                case 'hidden_element_found': {
                    const current = await this.getCurrentCount(req.type);
                    return Math.min(100, (current / req.count) * 100);
                }
                
                case 'scare_points_earned': {
                    const profile = horrorProfile.getCurrentProfile();
                    const current = profile ? (profile.statistics.totalPointsEarned || 0) : 0;
                    return Math.min(100, (current / req.count) * 100);
                }
                
                case 'horror_level': {
                    const profile = horrorProfile.getCurrentProfile();
                    if (!profile) return 0;
                    const currentLevel = HorrorUtils.getHorrorLevel(profile.statistics.experience || 0);
                    return Math.min(100, (currentLevel.level / req.level) * 100);
                }
                
                default:
                    return 0;
            }
        } catch (error) {
            console.error('Failed to calculate achievement progress:', error);
            return 0;
        }
    }

    /**
     * Get current count for achievement tracking
     */
    async getCurrentCount(type) {
        if (!this.userId) return 0;
        
        const allProgress = await horrorStorage.getAllProgress(this.userId);
        
        switch (type) {
            case 'story_completed':
                return allProgress.filter(p => p.contentType === 'story' && p.progress.completed).length;
            case 'tour_completed':
                return allProgress.filter(p => p.contentType === 'tour' && p.progress.completed).length;
            case 'seance_participated':
                return allProgress.filter(p => p.contentType === 'seance').length;
            case 'audio_episode_completed':
                return allProgress.filter(p => p.contentType === 'audio_drama' && p.progress.completed).length;
            case 'audio_series_completed': {
                const seriesProgress = {};
                allProgress
                    .filter(p => p.contentType === 'audio_drama' && p.progress.completed)
                    .forEach(p => {
                        const [seriesId] = p.contentId.split(':');
                        seriesProgress[seriesId] = (seriesProgress[seriesId] || 0) + 1;
                    });
                return Object.values(seriesProgress).filter(count => count >= 3).length;
            }
            case 'hidden_element_found':
                return allProgress.reduce((total, p) => {
                    return total + (p.metadata?.hiddenElementsFound || 0);
                }, 0);
            default:
                return 0;
        }
    }

    /**
     * Trigger achievement check for specific activity
     */
    async triggerAchievementCheck(activityType, activityData = {}) {
        await this.checkAchievements({ type: activityType, data: activityData });
    }
}

// Global achievement system instance
const horrorAchievements = new HorrorAchievementSystem();

// Export for module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = HorrorAchievementSystem;
}