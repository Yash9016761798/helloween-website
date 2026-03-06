/**
 * Horror Website Utility Functions
 * Shared utilities for all enhancement features
 */

class HorrorUtils {
    /**
     * Generate unique ID
     */
    static generateId(prefix = 'id') {
        return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Format time duration
     */
    static formatDuration(seconds) {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = Math.floor(seconds % 60);

        if (hours > 0) {
            return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        }
        return `${minutes}:${secs.toString().padStart(2, '0')}`;
    }

    /**
     * Format date for display
     */
    static formatDate(dateString, options = {}) {
        const date = new Date(dateString);
        const defaultOptions = {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        };
        return date.toLocaleDateString('en-US', { ...defaultOptions, ...options });
    }

    /**
     * Calculate reading time estimate
     */
    static calculateReadingTime(text, wordsPerMinute = 200) {
        const words = text.trim().split(/\s+/).length;
        const minutes = Math.ceil(words / wordsPerMinute);
        return minutes;
    }

    /**
     * Debounce function calls
     */
    static debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    /**
     * Throttle function calls
     */
    static throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    /**
     * Deep clone object
     */
    static deepClone(obj) {
        if (obj === null || typeof obj !== 'object') return obj;
        if (obj instanceof Date) return new Date(obj.getTime());
        if (obj instanceof Array) return obj.map(item => this.deepClone(item));
        if (typeof obj === 'object') {
            const clonedObj = {};
            for (const key in obj) {
                if (obj.hasOwnProperty(key)) {
                    clonedObj[key] = this.deepClone(obj[key]);
                }
            }
            return clonedObj;
        }
    }

    /**
     * Sanitize HTML to prevent XSS
     */
    static sanitizeHTML(str) {
        const temp = document.createElement('div');
        temp.textContent = str;
        return temp.innerHTML;
    }

    /**
     * Create horror-themed notification
     */
    static showNotification(message, type = 'info', duration = 3000) {
        const notification = document.createElement('div');
        notification.className = `horror-notification horror-notification-${type}`;
        notification.innerHTML = `
            <div class="horror-notification-content">
                <span class="horror-notification-icon">${this.getNotificationIcon(type)}</span>
                <span class="horror-notification-message">${this.sanitizeHTML(message)}</span>
                <button class="horror-notification-close" onclick="this.parentElement.parentElement.remove()">×</button>
            </div>
        `;

        // Add to page
        let container = document.getElementById('horror-notifications');
        if (!container) {
            container = document.createElement('div');
            container.id = 'horror-notifications';
            container.className = 'horror-notifications-container';
            document.body.appendChild(container);
        }

        container.appendChild(notification);

        // Auto-remove after duration
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, duration);

        // Add entrance animation
        setTimeout(() => {
            notification.classList.add('horror-notification-show');
        }, 10);

        return notification;
    }

    /**
     * Get notification icon based on type
     */
    static getNotificationIcon(type) {
        const icons = {
            success: '✓',
            error: '⚠',
            warning: '⚡',
            info: 'ℹ',
            achievement: '🏆',
            points: '⭐',
            level: '📈'
        };
        return icons[type] || icons.info;
    }

    /**
     * Play horror sound effect
     */
    static playSound(soundName, volume = 0.5) {
        try {
            const audio = new Audio(`sounds/${soundName}.mp3`);
            audio.volume = volume;
            audio.play().catch(error => {
                console.warn('Could not play sound:', error);
            });
        } catch (error) {
            console.warn('Sound not available:', soundName);
        }
    }

    /**
     * Create typing effect for text
     */
    static typeText(element, text, speed = 50, callback = null) {
        element.textContent = '';
        let i = 0;
        
        const typeInterval = setInterval(() => {
            if (i < text.length) {
                element.textContent += text.charAt(i);
                i++;
            } else {
                clearInterval(typeInterval);
                if (callback) callback();
            }
        }, speed);

        return typeInterval;
    }

    /**
     * Create flickering candle effect
     */
    static flickerCandle(element) {
        const flicker = () => {
            const intensity = 0.8 + Math.random() * 0.4;
            const hue = 25 + Math.random() * 10;
            element.style.filter = `brightness(${intensity}) hue-rotate(${hue}deg)`;
            
            setTimeout(flicker, 100 + Math.random() * 200);
        };
        flicker();
    }

    /**
     * Create floating particle effect
     */
    static createParticles(container, count = 20) {
        for (let i = 0; i < count; i++) {
            const particle = document.createElement('div');
            particle.className = 'horror-particle';
            particle.style.cssText = `
                position: absolute;
                width: ${2 + Math.random() * 4}px;
                height: ${2 + Math.random() * 4}px;
                background: rgba(255, 0, 0, ${0.3 + Math.random() * 0.4});
                border-radius: 50%;
                left: ${Math.random() * 100}%;
                animation: horrorFloat ${10 + Math.random() * 10}s infinite linear;
                animation-delay: ${Math.random() * 5}s;
            `;
            container.appendChild(particle);
        }
    }

    /**
     * Calculate experience points for activity
     */
    static calculateExperience(activityType, data = {}) {
        const basePoints = {
            story_read: 10,
            story_completed: 25,
            game_played: 15,
            game_won: 30,
            tour_started: 20,
            tour_completed: 50,
            hotspot_discovered: 5,
            hidden_element_found: 15,
            seance_participated: 20,
            seance_completed: 35,
            audio_episode_started: 10,
            audio_episode_completed: 20,
            audio_series_completed: 100,
            achievement_unlocked: 50,
            daily_login: 5,
            profile_completed: 25
        };

        let points = basePoints[activityType] || 0;

        // Apply multipliers based on difficulty or other factors
        if (data.difficulty) {
            const multipliers = { easy: 1, medium: 1.5, hard: 2, nightmare: 3 };
            points *= multipliers[data.difficulty] || 1;
        }

        if (data.bonus) {
            points *= data.bonus;
        }

        return Math.floor(points);
    }

    /**
     * Calculate scare points for activity
     */
    static calculateScarePoints(activityType, data = {}) {
        const basePoints = {
            story_read: 5,
            story_completed: 15,
            game_played: 10,
            game_won: 25,
            tour_started: 15,
            tour_completed: 40,
            hotspot_discovered: 3,
            hidden_element_found: 10,
            seance_participated: 15,
            seance_completed: 30,
            audio_episode_started: 8,
            audio_episode_completed: 18,
            audio_series_completed: 75,
            achievement_unlocked: 20,
            daily_login: 2,
            photo_uploaded: 5,
            contest_entered: 10
        };

        let points = basePoints[activityType] || 0;

        // Apply multipliers
        if (data.difficulty) {
            const multipliers = { easy: 1, medium: 1.2, hard: 1.5, nightmare: 2 };
            points *= multipliers[data.difficulty] || 1;
        }

        if (data.streak && data.streak > 1) {
            points *= Math.min(1 + (data.streak * 0.1), 2); // Max 2x multiplier
        }

        return Math.floor(points);
    }

    /**
     * Get horror level from experience points
     */
    static getHorrorLevel(experience) {
        const levels = [
            { level: 1, name: 'Novice', minExp: 0, maxExp: 99 },
            { level: 2, name: 'Curious', minExp: 100, maxExp: 249 },
            { level: 3, name: 'Brave', minExp: 250, maxExp: 499 },
            { level: 4, name: 'Fearless', minExp: 500, maxExp: 999 },
            { level: 5, name: 'Veteran', minExp: 1000, maxExp: 1999 },
            { level: 6, name: 'Expert', minExp: 2000, maxExp: 3999 },
            { level: 7, name: 'Master', minExp: 4000, maxExp: 7999 },
            { level: 8, name: 'Nightmare', minExp: 8000, maxExp: 15999 },
            { level: 9, name: 'Legend', minExp: 16000, maxExp: 31999 },
            { level: 10, name: 'Immortal', minExp: 32000, maxExp: Infinity }
        ];

        return levels.find(level => experience >= level.minExp && experience <= level.maxExp) || levels[0];
    }

    /**
     * Format large numbers with suffixes
     */
    static formatNumber(num) {
        if (num >= 1000000) {
            return (num / 1000000).toFixed(1) + 'M';
        }
        if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'K';
        }
        return num.toString();
    }

    /**
     * Create progress bar element
     */
    static createProgressBar(current, max, options = {}) {
        const percentage = Math.min((current / max) * 100, 100);
        const progressBar = document.createElement('div');
        progressBar.className = 'horror-progress-bar';
        progressBar.innerHTML = `
            <div class="horror-progress-track">
                <div class="horror-progress-fill" style="width: ${percentage}%"></div>
            </div>
            ${options.showText ? `<div class="horror-progress-text">${current}/${max}</div>` : ''}
        `;
        return progressBar;
    }

    /**
     * Validate email format
     */
    static isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    /**
     * Generate random horror-themed username
     */
    static generateHorrorUsername() {
        const adjectives = ['Dark', 'Shadow', 'Cursed', 'Haunted', 'Wicked', 'Sinister', 'Eerie', 'Ghostly', 'Macabre', 'Grim'];
        const nouns = ['Raven', 'Phantom', 'Wraith', 'Specter', 'Banshee', 'Demon', 'Witch', 'Vampire', 'Zombie', 'Ghoul'];
        const numbers = Math.floor(Math.random() * 999) + 1;
        
        const adjective = adjectives[Math.floor(Math.random() * adjectives.length)];
        const noun = nouns[Math.floor(Math.random() * nouns.length)];
        
        return `${adjective}${noun}${numbers}`;
    }

    /**
     * Check if user is on mobile device
     */
    static isMobile() {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    }

    /**
     * Get device orientation
     */
    static getOrientation() {
        return window.innerHeight > window.innerWidth ? 'portrait' : 'landscape';
    }

    /**
     * Create loading spinner
     */
    static createLoadingSpinner(text = 'Loading...') {
        const spinner = document.createElement('div');
        spinner.className = 'horror-loading-spinner';
        spinner.innerHTML = `
            <div class="horror-spinner-animation"></div>
            <div class="horror-spinner-text">${text}</div>
        `;
        return spinner;
    }

    /**
     * Local storage with error handling
     */
    static setLocalStorage(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error('Failed to save to localStorage:', error);
            return false;
        }
    }

    static getLocalStorage(key, defaultValue = null) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (error) {
            console.error('Failed to read from localStorage:', error);
            return defaultValue;
        }
    }

    /**
     * Session storage with error handling
     */
    static setSessionStorage(key, value) {
        try {
            sessionStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error('Failed to save to sessionStorage:', error);
            return false;
        }
    }

    static getSessionStorage(key, defaultValue = null) {
        try {
            const item = sessionStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (error) {
            console.error('Failed to read from sessionStorage:', error);
            return defaultValue;
        }
    }

    /**
     * Get time ago string
     */
    static getTimeAgo(timestamp) {
        const now = new Date();
        const time = new Date(timestamp);
        const diffInSeconds = Math.floor((now - time) / 1000);

        if (diffInSeconds < 60) {
            return 'Just now';
        } else if (diffInSeconds < 3600) {
            const minutes = Math.floor(diffInSeconds / 60);
            return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
        } else if (diffInSeconds < 86400) {
            const hours = Math.floor(diffInSeconds / 3600);
            return `${hours} hour${hours > 1 ? 's' : ''} ago`;
        } else if (diffInSeconds < 2592000) {
            const days = Math.floor(diffInSeconds / 86400);
            return `${days} day${days > 1 ? 's' : ''} ago`;
        } else {
            return this.formatDate(timestamp, { year: 'numeric', month: 'short', day: 'numeric' });
        }
    }

    /**
     * Format duration in hours and minutes
     */
    static formatDuration(totalMinutes) {
        if (totalMinutes < 60) {
            return `${Math.round(totalMinutes)}m`;
        }
        
        const hours = Math.floor(totalMinutes / 60);
        const minutes = Math.round(totalMinutes % 60);
        
        if (minutes === 0) {
            return `${hours}h`;
        }
        
        return `${hours}h ${minutes}m`;
    }

    /**
     * Create CSS animation keyframes
     */
    static addCSSAnimation(name, keyframes) {
        const style = document.createElement('style');
        style.textContent = `
            @keyframes ${name} {
                ${keyframes}
            }
        `;
        document.head.appendChild(style);
    }

    /**
     * Smooth scroll to element
     */
    static scrollToElement(element, offset = 0) {
        const elementPosition = element.offsetTop - offset;
        window.scrollTo({
            top: elementPosition,
            behavior: 'smooth'
        });
    }

    /**
     * Copy text to clipboard
     */
    static async copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            this.showNotification('Copied to clipboard!', 'success', 1500);
            return true;
        } catch (error) {
            console.error('Failed to copy to clipboard:', error);
            this.showNotification('Failed to copy to clipboard', 'error', 2000);
            return false;
        }
    }

    /**
     * Generate random color in horror theme
     */
    static getRandomHorrorColor() {
        const colors = [
            '#ff0000', '#cc0000', '#990000', '#660000',
            '#ff3300', '#ff6600', '#cc3300', '#993300',
            '#330000', '#220000', '#110000'
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    /**
     * Create horror-themed gradient
     */
    static createHorrorGradient(direction = 'to bottom') {
        const color1 = this.getRandomHorrorColor();
        const color2 = this.getRandomHorrorColor();
        return `linear-gradient(${direction}, ${color1}, ${color2})`;
    }
}

// Export for module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = HorrorUtils;
}