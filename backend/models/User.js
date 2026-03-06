/**
 * User Model - MongoDB Schema for user profiles
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    // Basic Information
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        minlength: 3,
        maxlength: 30
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true,
        minlength: 6
    },
    
    // Profile Information
    profile: {
        displayName: {
            type: String,
            default: function() { return this.username; }
        },
        avatar: {
            type: String,
            default: '👻'
        },
        bio: {
            type: String,
            maxlength: 500,
            default: ''
        },
        joinDate: {
            type: Date,
            default: Date.now
        },
        lastActive: {
            type: Date,
            default: Date.now
        }
    },

    // Horror Knowledge System
    horrorLevel: {
        level: {
            type: Number,
            default: 1,
            min: 1,
            max: 10
        },
        experience: {
            type: Number,
            default: 0,
            min: 0
        },
        levelName: {
            type: String,
            default: 'Novice'
        }
    },

    // Points System
    scarePoints: {
        current: {
            type: Number,
            default: 0,
            min: 0
        },
        totalEarned: {
            type: Number,
            default: 0,
            min: 0
        },
        totalSpent: {
            type: Number,
            default: 0,
            min: 0
        }
    },

    // Activity Statistics
    statistics: {
        storiesRead: {
            type: Number,
            default: 0
        },
        readingTime: {
            type: Number,
            default: 0 // in seconds
        },
        toursCompleted: {
            type: Number,
            default: 0
        },
        seancesAttended: {
            type: Number,
            default: 0
        },
        audioEpisodesListened: {
            type: Number,
            default: 0
        },
        totalTimeSpent: {
            type: Number,
            default: 0 // in seconds
        },
        activitiesCompleted: {
            type: Number,
            default: 0
        },
        loginStreak: {
            type: Number,
            default: 0
        },
        lastLoginDate: {
            type: Date,
            default: null
        }
    },

    // Achievements
    achievements: [{
        achievementId: {
            type: String,
            required: true
        },
        unlockedAt: {
            type: Date,
            default: Date.now
        },
        progress: {
            type: Number,
            default: 100
        }
    }],

    // Reading Progress
    readingProgress: [{
        storyId: String,
        storyTitle: String,
        category: String,
        progress: {
            type: Number,
            min: 0,
            max: 100,
            default: 0
        },
        startedAt: {
            type: Date,
            default: Date.now
        },
        lastReadAt: {
            type: Date,
            default: Date.now
        },
        completed: {
            type: Boolean,
            default: false
        },
        completedAt: Date
    }],

    // Activity History
    activityHistory: [{
        activityType: {
            type: String,
            required: true
        },
        activityData: {
            type: mongoose.Schema.Types.Mixed
        },
        experienceGained: {
            type: Number,
            default: 0
        },
        pointsGained: {
            type: Number,
            default: 0
        },
        timestamp: {
            type: Date,
            default: Date.now
        }
    }],

    // Preferences
    preferences: {
        theme: {
            type: String,
            enum: ['dark', 'darker', 'blood'],
            default: 'dark'
        },
        notifications: {
            type: Boolean,
            default: true
        },
        soundEffects: {
            type: Boolean,
            default: true
        },
        autoSave: {
            type: Boolean,
            default: true
        },
        privacy: {
            showProfile: {
                type: Boolean,
                default: true
            },
            showAchievements: {
                type: Boolean,
                default: true
            },
            showActivity: {
                type: Boolean,
                default: false
            }
        }
    },

    // Account Status
    isActive: {
        type: Boolean,
        default: true
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    verificationToken: String,
    resetPasswordToken: String,
    resetPasswordExpires: Date

}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Virtual for level progress
userSchema.virtual('levelProgress').get(function() {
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
    
    const currentLevel = levels.find(l => 
        this.horrorLevel.experience >= l.minExp && 
        this.horrorLevel.experience <= l.maxExp
    ) || levels[0];
    
    const nextLevel = levels[currentLevel.level] || currentLevel;
    const progressInLevel = this.horrorLevel.experience - currentLevel.minExp;
    const levelRange = nextLevel.minExp - currentLevel.minExp;
    const progressPercentage = levelRange > 0 ? (progressInLevel / levelRange) * 100 : 100;
    
    return {
        currentLevel,
        nextLevel,
        progressPercentage: Math.min(progressPercentage, 100),
        experienceToNext: Math.max(0, nextLevel.minExp - this.horrorLevel.experience)
    };
});

// Hash password before saving
userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    
    try {
        const salt = await bcrypt.genSalt(12);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

// Update level based on experience
userSchema.pre('save', function(next) {
    const levels = [
        { level: 1, name: 'Novice', minExp: 0 },
        { level: 2, name: 'Curious', minExp: 100 },
        { level: 3, name: 'Brave', minExp: 250 },
        { level: 4, name: 'Fearless', minExp: 500 },
        { level: 5, name: 'Veteran', minExp: 1000 },
        { level: 6, name: 'Expert', minExp: 2000 },
        { level: 7, name: 'Master', minExp: 4000 },
        { level: 8, name: 'Nightmare', minExp: 8000 },
        { level: 9, name: 'Legend', minExp: 16000 },
        { level: 10, name: 'Immortal', minExp: 32000 }
    ];
    
    const currentLevel = levels.reverse().find(l => this.horrorLevel.experience >= l.minExp);
    if (currentLevel) {
        this.horrorLevel.level = currentLevel.level;
        this.horrorLevel.levelName = currentLevel.name;
    }
    
    next();
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
};

// Add experience method
userSchema.methods.addExperience = function(amount, activityType = 'general') {
    const oldLevel = this.horrorLevel.level;
    this.horrorLevel.experience += amount;
    
    // Check if leveled up
    const newLevel = this.horrorLevel.level;
    const leveledUp = newLevel > oldLevel;
    
    // Add to activity history
    this.activityHistory.push({
        activityType: 'experience_gained',
        activityData: { amount, source: activityType },
        experienceGained: amount,
        timestamp: new Date()
    });
    
    return { leveledUp, oldLevel, newLevel, experienceGained: amount };
};

// Add scare points method
userSchema.methods.addScarePoints = function(amount, source = 'activity') {
    this.scarePoints.current += amount;
    this.scarePoints.totalEarned += amount;
    
    // Add to activity history
    this.activityHistory.push({
        activityType: 'points_earned',
        activityData: { amount, source },
        pointsGained: amount,
        timestamp: new Date()
    });
    
    return this.scarePoints.current;
};

// Spend scare points method
userSchema.methods.spendScarePoints = function(amount, item = 'unknown') {
    if (this.scarePoints.current < amount) {
        throw new Error('Insufficient scare points');
    }
    
    this.scarePoints.current -= amount;
    this.scarePoints.totalSpent += amount;
    
    // Add to activity history
    this.activityHistory.push({
        activityType: 'points_spent',
        activityData: { amount, item },
        pointsGained: -amount,
        timestamp: new Date()
    });
    
    return this.scarePoints.current;
};

// Update last active
userSchema.methods.updateLastActive = function() {
    this.profile.lastActive = new Date();
    return this.save();
};

module.exports = mongoose.model('User', userSchema);