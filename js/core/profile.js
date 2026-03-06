/**
 * Horror Website User Profile System
 * Manages user profiles, statistics, and preferences
 */

class HorrorProfile {
    constructor() {
        this.currentProfile = null;
        this.achievements = [];
        this.statistics = {};
        this.init();
    }

    /**
     * Initialize profile system
     */
    async init() {
        // Listen for auth state changes
        document.addEventListener('horrorAuthStateChange', (event) => {
            this.handleAuthChange(event.detail);
        });

        // Load current user profile if authenticated
        if (horrorAuth.isAuthenticated()) {
            await this.loadProfile(horrorAuth.getCurrentUser().userId);
        }
    }

    /**
     * Handle authentication state changes
     */
    async handleAuthChange(authData) {
        const { event, user } = authData;

        switch (event) {
            case 'login':
            case 'register':
            case 'session_loaded':
                if (user) {
                    await this.loadProfile(user.userId);
                }
                break;
            case 'logout':
                this.clearProfile();
                break;
            case 'user_updated':
                if (user) {
                    this.currentProfile = user;
                    this.updateProfileDisplay();
                }
                break;
        }
    }

    /**
     * Load user profile
     */
    async loadProfile(userId) {
        try {
            // Load from storage
            let profile = await horrorStorage.getProfile(userId);
            
            // If not in IndexedDB, try to get from auth system
            if (!profile) {
                profile = horrorAuth.getCurrentUser();
                if (profile) {
                    await horrorStorage.saveProfile(profile);
                }
            }

            if (profile) {
                this.currentProfile = profile;
                await this.loadAchievements(userId);
                this.updateProfileDisplay();
                this.updateStatistics();
            }
        } catch (error) {
            console.error('Failed to load profile:', error);
        }
    }

    /**
     * Load user achievements
     */
    async loadAchievements(userId) {
        try {
            this.achievements = await horrorStorage.getAchievements(userId);
        } catch (error) {
            console.error('Failed to load achievements:', error);
            this.achievements = [];
        }
    }

    /**
     * Clear profile data
     */
    clearProfile() {
        this.currentProfile = null;
        this.achievements = [];
        this.statistics = {};
        this.updateProfileDisplay();
    }

    /**
     * Update profile display in UI
     */
    updateProfileDisplay() {
        // Update user info displays
        const userInfoElements = document.querySelectorAll('.horror-user-info');
        const userAvatars = document.querySelectorAll('.horror-user-avatar');
        const userLevels = document.querySelectorAll('.horror-user-level');
        const userPoints = document.querySelectorAll('.horror-user-points');

        if (this.currentProfile) {
            const level = HorrorUtils.getHorrorLevel(this.currentProfile.statistics.experience);
            const initials = this.currentProfile.username.substring(0, 2).toUpperCase();

            userInfoElements.forEach(el => {
                el.textContent = this.currentProfile.username;
                el.style.display = 'inline-block';
            });

            userAvatars.forEach(el => {
                el.textContent = initials;
                el.style.display = 'flex';
            });

            userLevels.forEach(el => {
                el.textContent = `Lv.${level.level}`;
                el.style.display = 'inline-block';
            });

            userPoints.forEach(el => {
                el.textContent = `${HorrorUtils.formatNumber(this.currentProfile.statistics.scarePoints)} SP`;
                el.style.display = 'inline-block';
            });
        } else {
            userInfoElements.forEach(el => el.style.display = 'none');
            userAvatars.forEach(el => el.style.display = 'none');
            userLevels.forEach(el => el.style.display = 'none');
            userPoints.forEach(el => el.style.display = 'none');
        }
    }

    /**
     * Update user statistics
     */
    async updateStatistics() {
        if (!this.currentProfile) return;

        try {
            // Get all progress data
            const allProgress = await horrorStorage.getAllProgress(this.currentProfile.userId);
            const transactions = await horrorStorage.getTransactions(this.currentProfile.userId);
            const conversations = await horrorStorage.getConversations(this.currentProfile.userId);

            // Calculate statistics
            const completedStories = allProgress.filter(p => p.contentType === 'story' && p.progress.completed).length;
            const totalReadingTime = allProgress.reduce((total, p) => {
                return total + (p.metadata?.readingTime || 0);
            }, 0);

            const totalPointsEarned = transactions
                .filter(t => t.type === 'earn')
                .reduce((total, t) => total + t.amount, 0);

            // Update profile statistics
            this.currentProfile.statistics = {
                ...this.currentProfile.statistics,
                storiesRead: completedStories,
                totalTimeSpent: totalReadingTime,
                activitiesCompleted: allProgress.filter(p => p.progress.completed).length,
                achievementsUnlocked: this.achievements.length,
                conversationsHad: conversations.length,
                totalPointsEarned: totalPointsEarned
            };

            // Save updated profile
            await this.saveProfile();
        } catch (error) {
            console.error('Failed to update statistics:', error);
        }
    }

    /**
     * Save profile to storage
     */
    async saveProfile() {
        if (!this.currentProfile) return false;

        try {
            // Update last active timestamp
            this.currentProfile.lastActive = new Date().toISOString();

            // Save to storage
            await horrorStorage.saveProfile(this.currentProfile);
            
            // Update auth system
            horrorAuth.updateUser(this.currentProfile);

            return true;
        } catch (error) {
            console.error('Failed to save profile:', error);
            return false;
        }
    }

    /**
     * Update user preferences
     */
    async updatePreferences(preferences) {
        if (!this.currentProfile) return false;

        this.currentProfile.preferences = {
            ...this.currentProfile.preferences,
            ...preferences
        };

        return await this.saveProfile();
    }

    /**
     * Award experience points
     */
    async awardExperience(activityType, data = {}) {
        if (!this.currentProfile) return false;

        const experience = HorrorUtils.calculateExperience(activityType, data);
        const oldLevel = HorrorUtils.getHorrorLevel(this.currentProfile.statistics.experience);
        
        this.currentProfile.statistics.experience += experience;
        
        const newLevel = HorrorUtils.getHorrorLevel(this.currentProfile.statistics.experience);

        // Check for level up
        if (newLevel.level > oldLevel.level) {
            this.handleLevelUp(oldLevel, newLevel);
        }

        // Save transaction
        await horrorStorage.saveTransaction(this.currentProfile.userId, {
            type: 'experience',
            amount: experience,
            source: activityType,
            description: `Experience gained from ${activityType}`,
            metadata: data
        });

        await this.saveProfile();
        this.updateProfileDisplay();

        // Trigger achievement check
        if (typeof horrorAchievements !== 'undefined') {
            await horrorAchievements.triggerAchievementCheck(activityType, data);
        }

        // Show notification
        HorrorUtils.showNotification(`+${experience} XP from ${activityType}`, 'info', 2000);

        return true;
    }

    /**
     * Award scare points
     */
    async awardScarePoints(activityType, data = {}) {
        if (!this.currentProfile) return false;

        const points = HorrorUtils.calculateScarePoints(activityType, data);
        this.currentProfile.statistics.scarePoints += points;
        
        // Update total points earned
        this.currentProfile.statistics.totalPointsEarned = (this.currentProfile.statistics.totalPointsEarned || 0) + points;

        // Save transaction
        await horrorStorage.saveTransaction(this.currentProfile.userId, {
            type: 'earn',
            amount: points,
            source: activityType,
            description: `Scare points earned from ${activityType}`,
            metadata: data
        });

        await this.saveProfile();
        this.updateProfileDisplay();

        // Trigger achievement check
        if (typeof horrorAchievements !== 'undefined') {
            await horrorAchievements.triggerAchievementCheck(activityType, data);
        }

        // Dispatch points earned event
        document.dispatchEvent(new CustomEvent('horrorPointsEarned', {
            detail: { points, activityType, data }
        }));

        // Show notification
        HorrorUtils.showNotification(`+${points} Scare Points!`, 'points', 2000);

        return true;
    }

    /**
     * Handle level up
     */
    handleLevelUp(oldLevel, newLevel) {
        // Show level up notification
        HorrorUtils.showNotification(
            `Level Up! You are now ${newLevel.name} (Level ${newLevel.level})!`,
            'level',
            5000
        );

        // Play level up sound
        HorrorUtils.playSound('levelup', 0.7);

        // Award bonus points for leveling up
        this.currentProfile.statistics.scarePoints += newLevel.level * 10;

        // Dispatch level up event
        document.dispatchEvent(new CustomEvent('horrorLevelUp', {
            detail: { oldLevel, newLevel, user: this.currentProfile }
        }));
    }

    /**
     * Get current profile
     */
    getCurrentProfile() {
        return this.currentProfile;
    }

    /**
     * Get user statistics
     */
    getStatistics() {
        return this.currentProfile ? this.currentProfile.statistics : {};
    }

    /**
     * Get user achievements
     */
    getAchievements() {
        return this.achievements;
    }

    /**
     * Check if user has achievement
     */
    hasAchievement(badgeId) {
        return this.achievements.some(achievement => achievement.badgeId === badgeId);
    }

    /**
     * Create user dashboard
     */
    createDashboard() {
        if (!this.currentProfile) return null;

        const level = HorrorUtils.getHorrorLevel(this.currentProfile.statistics.experience);
        const stats = this.currentProfile.statistics;

        const dashboard = document.createElement('div');
        dashboard.className = 'horror-dashboard';
        dashboard.innerHTML = `
            <h2>👻 ${this.currentProfile.username}'s Dark Profile</h2>
            
            <div class="horror-level-display">
                <div class="horror-level-badge">Level ${level.level}</div>
                <div class="horror-level-name">${level.name}</div>
                <div class="horror-progress-bar">
                    ${HorrorUtils.createProgressBar(
                        stats.experience - level.minExp,
                        level.maxExp - level.minExp,
                        { showText: true }
                    ).outerHTML}
                </div>
            </div>

            <div class="horror-stats-grid">
                <div class="horror-stat-card">
                    <div class="horror-stat-value">${HorrorUtils.formatNumber(stats.scarePoints)}</div>
                    <div class="horror-stat-label">Scare Points</div>
                </div>
                <div class="horror-stat-card">
                    <div class="horror-stat-value">${stats.storiesRead || 0}</div>
                    <div class="horror-stat-label">Stories Read</div>
                </div>
                <div class="horror-stat-card">
                    <div class="horror-stat-value">${this.achievements.length}</div>
                    <div class="horror-stat-label">Achievements</div>
                </div>
                <div class="horror-stat-card">
                    <div class="horror-stat-value">${stats.activitiesCompleted || 0}</div>
                    <div class="horror-stat-label">Activities Completed</div>
                </div>
                <div class="horror-stat-card">
                    <div class="horror-stat-value">${HorrorUtils.formatDuration(stats.totalTimeSpent || 0)}</div>
                    <div class="horror-stat-label">Time Spent</div>
                </div>
                <div class="horror-stat-card">
                    <div class="horror-stat-value">${HorrorUtils.formatDate(this.currentProfile.createdAt, { year: 'numeric', month: 'short' })}</div>
                    <div class="horror-stat-label">Member Since</div>
                </div>
            </div>

            <div class="horror-achievements-section">
                <h3>🏆 Recent Achievements</h3>
                <div class="horror-achievements-grid">
                    ${this.achievements.slice(-6).map(achievement => `
                        <div class="horror-badge horror-badge-${achievement.rarity}" title="${achievement.description}">
                            ${this.getAchievementIcon(achievement.category)}
                        </div>
                    `).join('')}
                </div>
            </div>
        `;

        return dashboard;
    }

    /**
     * Get achievement icon based on category
     */
    getAchievementIcon(category) {
        const icons = {
            explorer: '🗺️',
            scholar: '📚',
            survivor: '💀',
            social: '👥',
            collector: '🎭',
            master: '👑',
            special: '⭐'
        };
        return icons[category] || '🏆';
    }

    /**
     * Export user data
     */
    async exportData() {
        if (!this.currentProfile) return null;

        try {
            const data = await horrorStorage.exportUserData(this.currentProfile.userId);
            
            // Create downloadable file
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            
            const a = document.createElement('a');
            a.href = url;
            a.download = `horror-profile-${this.currentProfile.username}-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            HorrorUtils.showNotification('Profile data exported successfully!', 'success');
            return true;
        } catch (error) {
            console.error('Failed to export data:', error);
            HorrorUtils.showNotification('Failed to export profile data', 'error');
            return false;
        }
    }
}

/**
 * Profile Manager for Dashboard
 */
class ProfileManager {
    static async initializeProfile() {
        try {
            // Load user data
            const user = horrorAuth.getCurrentUser();
            if (!user) {
                // Redirect to login or show guest mode
                this.showGuestMode();
                return;
            }

            // Update profile display
            await this.updateProfileDisplay(user);
            await this.updateDashboardStats(user);
            await this.loadAchievements(user.userId);
            await this.loadRecentActivity(user.userId);
            
        } catch (error) {
            console.error('Failed to initialize profile:', error);
            this.showErrorState();
        }
    }

    static async updateProfileDisplay(user) {
        // Update user info
        document.getElementById('username').textContent = user.username || 'Dark Soul';
        document.getElementById('userEmail').textContent = user.email || 'soul@haunted.night';
        document.getElementById('memberSince').textContent = `Member since: ${HorrorUtils.formatDate(user.createdAt)}`;
        
        // Update avatar
        const avatar = document.getElementById('userAvatar');
        avatar.textContent = user.username ? user.username.substring(0, 2).toUpperCase() : '👤';
        
        // Update header stats
        const stats = user.statistics || {};
        document.getElementById('scarePoints').textContent = HorrorUtils.formatNumber(stats.scarePoints || 0);
        document.getElementById('horrorLevel').textContent = HorrorUtils.getHorrorLevel(stats.experience || 0).level;
        document.getElementById('totalAchievements').textContent = stats.achievementsUnlocked || 0;
    }

    static async updateDashboardStats(user) {
        const stats = user.statistics || {};
        const level = HorrorUtils.getHorrorLevel(stats.experience || 0);
        
        // Knowledge Level Card
        document.getElementById('knowledgeLevel').textContent = level.level;
        document.getElementById('knowledgeTitle').textContent = level.name;
        document.getElementById('knowledgeXP').textContent = `${stats.experience || 0} / ${level.maxExp} XP`;
        
        const progressPercent = ((stats.experience || 0) - level.minExp) / (level.maxExp - level.minExp) * 100;
        document.getElementById('knowledgeProgress').style.width = `${Math.max(0, Math.min(100, progressPercent))}%`;
        
        // Scare Points Card
        document.getElementById('currentPoints').textContent = HorrorUtils.formatNumber(stats.scarePoints || 0);
        document.getElementById('totalEarned').textContent = HorrorUtils.formatNumber(stats.totalPointsEarned || 0);
        document.getElementById('totalSpent').textContent = HorrorUtils.formatNumber((stats.totalPointsEarned || 0) - (stats.scarePoints || 0));
        
        // Reading Progress Card
        document.getElementById('storiesRead').textContent = stats.storiesRead || 0;
        document.getElementById('readingTime').textContent = HorrorUtils.formatDuration(stats.totalReadingTime || 0);
        
        // Get current reading progress
        const currentProgress = await this.getCurrentReadingProgress(user.userId);
        if (currentProgress) {
            document.getElementById('currentStory').textContent = currentProgress.title;
            document.getElementById('currentProgress').textContent = `${Math.round(currentProgress.progress)}%`;
        } else {
            document.getElementById('currentStory').textContent = 'None';
            document.getElementById('currentProgress').textContent = '0%';
        }
        
        // Activity Statistics Card
        document.getElementById('totalTime').textContent = HorrorUtils.formatDuration(stats.totalTimeSpent || 0);
        document.getElementById('activitiesCompleted').textContent = stats.activitiesCompleted || 0;
        document.getElementById('toursCompleted').textContent = stats.toursCompleted || 0;
        document.getElementById('seancesAttended').textContent = stats.conversationsHad || 0;
    }

    static async getCurrentReadingProgress(userId) {
        try {
            const allProgress = await horrorStorage.getAllProgress(userId);
            const currentReading = allProgress
                .filter(p => p.contentType === 'story' && !p.progress.completed && p.progress.percentage > 0)
                .sort((a, b) => new Date(b.progress.lastAccessed) - new Date(a.progress.lastAccessed))[0];
            
            if (currentReading) {
                return {
                    title: currentReading.metadata?.title || 'Unknown Story',
                    progress: currentReading.progress.percentage
                };
            }
            return null;
        } catch (error) {
            console.error('Failed to get current reading progress:', error);
            return null;
        }
    }

    static async loadAchievements(userId) {
        try {
            const achievements = await horrorStorage.getAchievements(userId);
            const achievementGrid = document.getElementById('achievementGrid');
            
            // Define available achievements
            const allAchievements = [
                { id: 'first_story', icon: '📖', name: 'First Story', description: 'Read your first horror story' },
                { id: 'story_master', icon: '📚', name: 'Story Master', description: 'Read 10 horror stories' },
                { id: 'night_owl', icon: '🦉', name: 'Night Owl', description: 'Read stories after midnight' },
                { id: 'explorer', icon: '🗺️', name: 'Explorer', description: 'Complete your first virtual tour' },
                { id: 'tour_guide', icon: '👻', name: 'Tour Guide', description: 'Complete 5 virtual tours' },
                { id: 'spirit_talker', icon: '🔮', name: 'Spirit Talker', description: 'Participate in a séance' },
                { id: 'medium', icon: '👁️', name: 'Medium', description: 'Participate in 10 séances' },
                { id: 'collector', icon: '🎭', name: 'Collector', description: 'Earn 1000 scare points' },
                { id: 'horror_expert', icon: '👑', name: 'Horror Expert', description: 'Reach level 10' },
                { id: 'completionist', icon: '⭐', name: 'Completionist', description: 'Complete all available content' }
            ];
            
            achievementGrid.innerHTML = allAchievements.map(achievement => {
                const isUnlocked = achievements.some(a => a.badgeId === achievement.id);
                return `
                    <div class="achievement-badge ${isUnlocked ? '' : 'locked'}" 
                         title="${achievement.name}: ${achievement.description}">
                        ${achievement.icon}
                    </div>
                `;
            }).join('');
            
        } catch (error) {
            console.error('Failed to load achievements:', error);
        }
    }

    static async loadRecentActivity(userId) {
        try {
            const transactions = await horrorStorage.getTransactions(userId);
            const recentActivity = document.getElementById('recentActivity');
            
            // Get recent transactions (last 10)
            const recentTransactions = transactions
                .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
                .slice(0, 10);
            
            if (recentTransactions.length === 0) {
                recentActivity.innerHTML = `
                    <div class="activity-item">
                        <div class="activity-icon">👻</div>
                        <div class="activity-text">Welcome to the horror realm! Start exploring to see your activity here.</div>
                        <div class="activity-time">Now</div>
                    </div>
                `;
                return;
            }
            
            recentActivity.innerHTML = recentTransactions.map(transaction => {
                const icon = this.getActivityIcon(transaction.type, transaction.source);
                const timeAgo = HorrorUtils.getTimeAgo(transaction.timestamp);
                
                return `
                    <div class="activity-item">
                        <div class="activity-icon">${icon}</div>
                        <div class="activity-text">${transaction.description}</div>
                        <div class="activity-time">${timeAgo}</div>
                    </div>
                `;
            }).join('');
            
        } catch (error) {
            console.error('Failed to load recent activity:', error);
        }
    }

    static getActivityIcon(type, source) {
        const icons = {
            earn: '⚡',
            spend: '💸',
            experience: '🧠',
            achievement: '🏆',
            story: '📖',
            tour: '🗺️',
            seance: '🔮',
            game: '🎮'
        };
        
        return icons[source] || icons[type] || '👻';
    }

    static showGuestMode() {
        // Show guest mode message
        const profileContainer = document.querySelector('.profile-container');
        profileContainer.innerHTML = `
            <nav class="nav-buttons">
                <a href="creative.html" class="nav-button">🏠 HOME</a>
                <a href="events.html" class="nav-button">📅 EVENTS</a>
                <a href="gallery.html" class="nav-button">🖼️ GALLERY</a>
                <a href="Game.html" class="nav-button">🎮 GAMES</a>
                <a href="Stories.html" class="nav-button">📚 STORIES</a>
                <a href="seance.html" class="nav-button">🔮 SÉANCE</a>
                <a href="audio-dramas.html" class="nav-button">🎧 AUDIO</a>
                <a href="achievements.html" class="nav-button">🏆 ACHIEVEMENTS</a>
            </nav>
            <div class="profile-header">
                <h1 class="profile-title">👻 Guest Mode</h1>
                <p style="color: #ccc; font-size: 1.2em; margin: 20px 0;">Create an account to track your progress and unlock achievements!</p>
                <div style="margin-top: 30px;">
                    <a href="login.html" class="nav-button" style="margin: 10px; padding: 15px 30px; font-size: 1.2em;">🔑 Login</a>
                    <a href="register.html" class="nav-button" style="margin: 10px; padding: 15px 30px; font-size: 1.2em;">📝 Register</a>
                </div>
                <div style="margin-top: 30px; color: #666;">
                    <p>🎃 Join the darkness to:</p>
                    <ul style="text-align: left; max-width: 400px; margin: 0 auto;">
                        <li>Track your horror reading progress</li>
                        <li>Unlock spooky achievements</li>
                        <li>Earn scare points and rewards</li>
                        <li>Participate in séances</li>
                        <li>Complete virtual tours</li>
                        <li>Listen to audio dramas</li>
                        <li>Level up your horror knowledge</li>
                    </ul>
                </div>
            </div>
        `;
    }

    static showErrorState() {
        const profileContainer = document.querySelector('.profile-container');
        profileContainer.innerHTML = `
            <div class="profile-header">
                <h1 class="profile-title">😱 Something Went Wrong</h1>
                <p>Failed to load your profile. Please try refreshing the page.</p>
                <button class="nav-button" onclick="window.location.reload()">Refresh</button>
            </div>
        `;
    }

    static exportUserData() {
        const user = horrorAuth.getCurrentUser();
        if (!user) return null;

        return {
            profile: user,
            exportDate: new Date().toISOString(),
            version: '1.0'
        };
    }

    static async importUserData(userData) {
        if (!userData || !userData.profile) {
            throw new Error('Invalid user data format');
        }

        // Validate and import user data
        const user = userData.profile;
        user.lastActive = new Date().toISOString();
        
        // Save to storage
        await horrorStorage.saveProfile(user);
        
        // Update auth system
        horrorAuth.updateUser(user);
        
        return true;
    }
}

// Global initialization function
function initializeProfile() {
    ProfileManager.initializeProfile();
}

// Initialize global profile instance
const horrorProfile = new HorrorProfile();

// Export for module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { HorrorProfile, ProfileManager };
}