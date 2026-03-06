/**
 * Horror Website Data Storage System
 * Handles IndexedDB operations for complex user data
 */

class HorrorStorage {
    constructor() {
        this.dbName = 'HorrorWebsiteDB';
        this.dbVersion = 1;
        this.db = null;
        this.init();
    }

    /**
     * Initialize IndexedDB
     */
    async init() {
        try {
            this.db = await this.openDatabase();
        } catch (error) {
            console.error('Failed to initialize database:', error);
            // Fallback to localStorage for critical operations
        }
    }

    /**
     * Open IndexedDB database
     */
    openDatabase() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.dbVersion);

            request.onerror = () => reject(request.error);
            request.onsuccess = () => resolve(request.result);

            request.onupgradeneeded = (event) => {
                const db = event.target.result;

                // User profiles store
                if (!db.objectStoreNames.contains('profiles')) {
                    const profileStore = db.createObjectStore('profiles', { keyPath: 'userId' });
                    profileStore.createIndex('username', 'username', { unique: true });
                    profileStore.createIndex('email', 'email', { unique: true });
                }

                // Achievements store
                if (!db.objectStoreNames.contains('achievements')) {
                    const achievementStore = db.createObjectStore('achievements', { keyPath: 'id', autoIncrement: true });
                    achievementStore.createIndex('userId', 'userId', { unique: false });
                    achievementStore.createIndex('badgeId', 'badgeId', { unique: false });
                }

                // Progress tracking store
                if (!db.objectStoreNames.contains('progress')) {
                    const progressStore = db.createObjectStore('progress', { keyPath: 'id', autoIncrement: true });
                    progressStore.createIndex('userId', 'userId', { unique: false });
                    progressStore.createIndex('contentId', 'contentId', { unique: false });
                    progressStore.createIndex('userContent', ['userId', 'contentId'], { unique: true });
                }

                // Séance conversations store
                if (!db.objectStoreNames.contains('conversations')) {
                    const conversationStore = db.createObjectStore('conversations', { keyPath: 'sessionId' });
                    conversationStore.createIndex('userId', 'userId', { unique: false });
                    conversationStore.createIndex('timestamp', 'startTime', { unique: false });
                }

                // Points transactions store
                if (!db.objectStoreNames.contains('transactions')) {
                    const transactionStore = db.createObjectStore('transactions', { keyPath: 'id', autoIncrement: true });
                    transactionStore.createIndex('userId', 'userId', { unique: false });
                    transactionStore.createIndex('timestamp', 'timestamp', { unique: false });
                }

                // Audio drama progress store
                if (!db.objectStoreNames.contains('audioProgress')) {
                    const audioStore = db.createObjectStore('audioProgress', { keyPath: 'id', autoIncrement: true });
                    audioStore.createIndex('userId', 'userId', { unique: false });
                    audioStore.createIndex('episodeId', 'episodeId', { unique: false });
                    audioStore.createIndex('userEpisode', ['userId', 'episodeId'], { unique: true });
                }

                // Virtual tour progress store
                if (!db.objectStoreNames.contains('tourProgress')) {
                    const tourStore = db.createObjectStore('tourProgress', { keyPath: 'id', autoIncrement: true });
                    tourStore.createIndex('userId', 'userId', { unique: false });
                    tourStore.createIndex('locationId', 'locationId', { unique: false });
                    tourStore.createIndex('userLocation', ['userId', 'locationId'], { unique: true });
                }
            };
        });
    }

    /**
     * Generic method to add data to a store
     */
    async add(storeName, data) {
        if (!this.db) {
            throw new Error('Database not initialized');
        }

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.add(data);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    /**
     * Generic method to update data in a store
     */
    async update(storeName, data) {
        if (!this.db) {
            throw new Error('Database not initialized');
        }

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.put(data);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    /**
     * Generic method to get data from a store
     */
    async get(storeName, key) {
        if (!this.db) {
            throw new Error('Database not initialized');
        }

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readonly');
            const store = transaction.objectStore(storeName);
            const request = store.get(key);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    /**
     * Generic method to get all data from a store
     */
    async getAll(storeName, indexName = null, indexValue = null) {
        if (!this.db) {
            throw new Error('Database not initialized');
        }

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readonly');
            const store = transaction.objectStore(storeName);
            
            let request;
            if (indexName && indexValue) {
                const index = store.index(indexName);
                request = index.getAll(indexValue);
            } else {
                request = store.getAll();
            }

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    /**
     * Generic method to delete data from a store
     */
    async delete(storeName, key) {
        if (!this.db) {
            throw new Error('Database not initialized');
        }

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.delete(key);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    /**
     * Save user profile
     */
    async saveProfile(profile) {
        try {
            await this.update('profiles', profile);
            return true;
        } catch (error) {
            console.error('Failed to save profile:', error);
            // Fallback to localStorage
            localStorage.setItem(`profile_${profile.userId}`, JSON.stringify(profile));
            return false;
        }
    }

    /**
     * Get user profile
     */
    async getProfile(userId) {
        try {
            const profile = await this.get('profiles', userId);
            return profile || null;
        } catch (error) {
            console.error('Failed to get profile:', error);
            // Fallback to localStorage
            const stored = localStorage.getItem(`profile_${userId}`);
            return stored ? JSON.parse(stored) : null;
        }
    }

    /**
     * Save reading progress
     */
    async saveProgress(userId, contentId, progressData) {
        const data = {
            userId,
            contentId,
            contentType: progressData.contentType || 'story',
            progress: {
                position: progressData.position || 0,
                percentage: progressData.percentage || 0,
                completed: progressData.completed || false,
                lastAccessed: new Date().toISOString()
            },
            metadata: progressData.metadata || {}
        };

        try {
            // Try to update existing progress first
            const existing = await this.getAll('progress', 'userContent', [userId, contentId]);
            if (existing.length > 0) {
                data.id = existing[0].id;
                await this.update('progress', data);
            } else {
                await this.add('progress', data);
            }
            return true;
        } catch (error) {
            console.error('Failed to save progress:', error);
            // Fallback to localStorage
            const key = `progress_${userId}_${contentId}`;
            localStorage.setItem(key, JSON.stringify(data));
            return false;
        }
    }

    /**
     * Get reading progress
     */
    async getProgress(userId, contentId) {
        try {
            const results = await this.getAll('progress', 'userContent', [userId, contentId]);
            return results.length > 0 ? results[0] : null;
        } catch (error) {
            console.error('Failed to get progress:', error);
            // Fallback to localStorage
            const key = `progress_${userId}_${contentId}`;
            const stored = localStorage.getItem(key);
            return stored ? JSON.parse(stored) : null;
        }
    }

    /**
     * Get all progress for a user
     */
    async getAllProgress(userId) {
        try {
            return await this.getAll('progress', 'userId', userId);
        } catch (error) {
            console.error('Failed to get all progress:', error);
            return [];
        }
    }

    /**
     * Save achievement
     */
    async saveAchievement(userId, badgeId, achievementData) {
        const data = {
            userId,
            badgeId,
            name: achievementData.name,
            description: achievementData.description,
            category: achievementData.category,
            rarity: achievementData.rarity,
            unlockedAt: new Date().toISOString(),
            metadata: achievementData.metadata || {}
        };

        try {
            await this.add('achievements', data);
            return true;
        } catch (error) {
            console.error('Failed to save achievement:', error);
            return false;
        }
    }

    /**
     * Get user achievements
     */
    async getAchievements(userId) {
        try {
            return await this.getAll('achievements', 'userId', userId);
        } catch (error) {
            console.error('Failed to get achievements:', error);
            return [];
        }
    }

    /**
     * Save séance conversation
     */
    async saveConversation(conversationData) {
        try {
            await this.update('conversations', conversationData);
            return true;
        } catch (error) {
            console.error('Failed to save conversation:', error);
            return false;
        }
    }

    /**
     * Get user conversations
     */
    async getConversations(userId) {
        try {
            return await this.getAll('conversations', 'userId', userId);
        } catch (error) {
            console.error('Failed to get conversations:', error);
            return [];
        }
    }

    /**
     * Save points transaction
     */
    async saveTransaction(userId, transactionData) {
        const data = {
            userId,
            type: transactionData.type, // 'earn' or 'spend'
            amount: transactionData.amount,
            source: transactionData.source,
            description: transactionData.description,
            timestamp: new Date().toISOString(),
            metadata: transactionData.metadata || {}
        };

        try {
            await this.add('transactions', data);
            return true;
        } catch (error) {
            console.error('Failed to save transaction:', error);
            return false;
        }
    }

    /**
     * Get user transactions
     */
    async getTransactions(userId) {
        try {
            return await this.getAll('transactions', 'userId', userId);
        } catch (error) {
            console.error('Failed to get transactions:', error);
            return [];
        }
    }

    /**
     * Save audio progress
     */
    async saveAudioProgress(userId, episodeId, progressData) {
        const data = {
            userId,
            episodeId,
            position: progressData.position || 0,
            duration: progressData.duration || 0,
            completed: progressData.completed || false,
            playbackSpeed: progressData.playbackSpeed || 1,
            lastPlayed: new Date().toISOString(),
            metadata: progressData.metadata || {}
        };

        try {
            const existing = await this.getAll('audioProgress', 'userEpisode', [userId, episodeId]);
            if (existing.length > 0) {
                data.id = existing[0].id;
                await this.update('audioProgress', data);
            } else {
                await this.add('audioProgress', data);
            }
            return true;
        } catch (error) {
            console.error('Failed to save audio progress:', error);
            return false;
        }
    }

    /**
     * Get audio progress
     */
    async getAudioProgress(userId, episodeId) {
        try {
            const results = await this.getAll('audioProgress', 'userEpisode', [userId, episodeId]);
            return results.length > 0 ? results[0] : null;
        } catch (error) {
            console.error('Failed to get audio progress:', error);
            return null;
        }
    }

    /**
     * Save tour progress
     */
    async saveTourProgress(userId, locationId, progressData) {
        const data = {
            userId,
            locationId,
            completed: progressData.completed || false,
            hotspotsVisited: progressData.hotspotsVisited || [],
            hiddenElementsFound: progressData.hiddenElementsFound || [],
            completionTime: progressData.completionTime || null,
            lastVisited: new Date().toISOString(),
            metadata: progressData.metadata || {}
        };

        try {
            const existing = await this.getAll('tourProgress', 'userLocation', [userId, locationId]);
            if (existing.length > 0) {
                data.id = existing[0].id;
                await this.update('tourProgress', data);
            } else {
                await this.add('tourProgress', data);
            }
            return true;
        } catch (error) {
            console.error('Failed to save tour progress:', error);
            return false;
        }
    }

    /**
     * Get tour progress
     */
    async getTourProgress(userId, locationId) {
        try {
            const results = await this.getAll('tourProgress', 'userLocation', [userId, locationId]);
            return results.length > 0 ? results[0] : null;
        } catch (error) {
            console.error('Failed to get tour progress:', error);
            return null;
        }
    }

    /**
     * Export all user data
     */
    async exportUserData(userId) {
        try {
            const data = {
                profile: await this.getProfile(userId),
                achievements: await this.getAchievements(userId),
                progress: await this.getAllProgress(userId),
                conversations: await this.getConversations(userId),
                transactions: await this.getTransactions(userId),
                audioProgress: await this.getAll('audioProgress', 'userId', userId),
                tourProgress: await this.getAll('tourProgress', 'userId', userId),
                exportDate: new Date().toISOString()
            };
            return data;
        } catch (error) {
            console.error('Failed to export user data:', error);
            return null;
        }
    }

    /**
     * Clear all data for a user
     */
    async clearUserData(userId) {
        try {
            const stores = ['profiles', 'achievements', 'progress', 'conversations', 'transactions', 'audioProgress', 'tourProgress'];
            
            for (const storeName of stores) {
                const items = await this.getAll(storeName, 'userId', userId);
                for (const item of items) {
                    await this.delete(storeName, item.id || item.userId || item.sessionId);
                }
            }
            return true;
        } catch (error) {
            console.error('Failed to clear user data:', error);
            return false;
        }
    }
}

// Initialize global storage instance
const horrorStorage = new HorrorStorage();

// Export for module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = HorrorStorage;
}