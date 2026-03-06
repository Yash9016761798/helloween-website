/**
 * Profile Routes
 * Handles user profile data, statistics, and activity tracking
 */

const express = require('express');
const User = require('../models/User');
const auth = require('../middleware/auth');
const { io } = require('../server');

const router = express.Router();

// @route   GET /api/profile/stats
// @desc    Get user statistics
// @access  Private
router.get('/stats', auth, async (req, res) => {
    try {
        const user = await User.findById(req.userId).select('-password');
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        const stats = {
            horrorLevel: user.horrorLevel,
            scarePoints: user.scarePoints,
            statistics: user.statistics,
            levelProgress: user.levelProgress,
            achievements: {
                total: user.achievements.length,
                recent: user.achievements.slice(-5).reverse()
            },
            recentActivity: user.activityHistory.slice(-10).reverse()
        };

        res.json(stats);

    } catch (error) {
        console.error('Get stats error:', error);
        res.status(500).json({ 
            error: 'Failed to get statistics', 
            message: error.message 
        });
    }
});

// @route   POST /api/profile/activity
// @desc    Record user activity
// @access  Private
router.post('/activity', auth, async (req, res) => {
    try {
        const { activityType, activityData } = req.body;
        
        if (!activityType) {
            return res.status(400).json({ 
                error: 'Activity type is required' 
            });
        }

        const user = await User.findById(req.userId);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Calculate experience and points based on activity type
        const rewards = calculateActivityRewards(activityType, activityData);
        
        // Add experience and points
        const levelResult = user.addExperience(rewards.experience, activityType);
        user.addScarePoints(rewards.points, activityType);

        // Update specific statistics
        updateUserStatistics(user, activityType, activityData);

        // Save user
        await user.save();

        // Emit real-time update
        io.to(`profile_${user._id}`).emit('activity_recorded', {
            activityType,
            rewards,
            levelResult,
            newStats: {
                experience: user.horrorLevel.experience,
                level: user.horrorLevel.level,
                points: user.scarePoints.current
            }
        });

        res.json({
            message: 'Activity recorded successfully',
            rewards,
            levelResult,
            currentStats: {
                experience: user.horrorLevel.experience,
                level: user.horrorLevel.level,
                levelName: user.horrorLevel.levelName,
                points: user.scarePoints.current
            }
        });

    } catch (error) {
        console.error('Record activity error:', error);
        res.status(500).json({ 
            error: 'Failed to record activity', 
            message: error.message 
        });
    }
});

// @route   POST /api/profile/reading-progress
// @desc    Update reading progress
// @access  Private
router.post('/reading-progress', auth, async (req, res) => {
    try {
        const { storyId, storyTitle, category, progress, completed } = req.body;
        
        const user = await User.findById(req.userId);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Find existing progress or create new
        let progressEntry = user.readingProgress.find(p => p.storyId === storyId);
        
        if (progressEntry) {
            progressEntry.progress = progress;
            progressEntry.lastReadAt = new Date();
            if (completed && !progressEntry.completed) {
                progressEntry.completed = true;
                progressEntry.completedAt = new Date();
                
                // Award completion rewards
                const rewards = calculateActivityRewards('story_completed', { category });
                user.addExperience(rewards.experience, 'story_completed');
                user.addScarePoints(rewards.points, 'story_completed');
                user.statistics.storiesRead += 1;
            }
        } else {
            progressEntry = {
                storyId,
                storyTitle,
                category,
                progress,
                completed: completed || false,
                startedAt: new Date(),
                lastReadAt: new Date()
            };
            
            if (completed) {
                progressEntry.completedAt = new Date();
                user.statistics.storiesRead += 1;
            }
            
            user.readingProgress.push(progressEntry);
        }

        await user.save();

        res.json({
            message: 'Reading progress updated',
            progress: progressEntry
        });

    } catch (error) {
        console.error('Update reading progress error:', error);
        res.status(500).json({ 
            error: 'Failed to update reading progress', 
            message: error.message 
        });
    }
});

// @route   GET /api/profile/leaderboard
// @desc    Get leaderboard data
// @access  Private
router.get('/leaderboard', auth, async (req, res) => {
    try {
        const { type = 'level', limit = 10 } = req.query;
        
        let sortField;
        switch (type) {
            case 'level':
                sortField = { 'horrorLevel.experience': -1 };
                break;
            case 'points':
                sortField = { 'scarePoints.totalEarned': -1 };
                break;
            case 'stories':
                sortField = { 'statistics.storiesRead': -1 };
                break;
            case 'achievements':
                sortField = { 'achievements': -1 };
                break;
            default:
                sortField = { 'horrorLevel.experience': -1 };
        }

        const users = await User.find({ isActive: true })
            .select('username profile.displayName horrorLevel scarePoints statistics achievements')
            .sort(sortField)
            .limit(parseInt(limit));

        const leaderboard = users.map((user, index) => ({
            rank: index + 1,
            username: user.username,
            displayName: user.profile.displayName,
            level: user.horrorLevel.level,
            levelName: user.horrorLevel.levelName,
            experience: user.horrorLevel.experience,
            totalPoints: user.scarePoints.totalEarned,
            storiesRead: user.statistics.storiesRead,
            achievementCount: user.achievements.length
        }));

        res.json({ leaderboard, type });

    } catch (error) {
        console.error('Get leaderboard error:', error);
        res.status(500).json({ 
            error: 'Failed to get leaderboard', 
            message: error.message 
        });
    }
});

// @route   POST /api/profile/export
// @desc    Export user profile data
// @access  Private
router.post('/export', auth, async (req, res) => {
    try {
        const user = await User.findById(req.userId).select('-password');
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        const exportData = {
            exportDate: new Date().toISOString(),
            profile: {
                username: user.username,
                email: user.email,
                profile: user.profile,
                horrorLevel: user.horrorLevel,
                scarePoints: user.scarePoints,
                statistics: user.statistics,
                achievements: user.achievements,
                readingProgress: user.readingProgress,
                preferences: user.preferences
            }
        };

        res.json({
            message: 'Profile data exported successfully',
            data: exportData
        });

    } catch (error) {
        console.error('Export profile error:', error);
        res.status(500).json({ 
            error: 'Failed to export profile', 
            message: error.message 
        });
    }
});

// Helper function to calculate activity rewards
function calculateActivityRewards(activityType, data = {}) {
    const baseRewards = {
        story_read: { experience: 10, points: 5 },
        story_completed: { experience: 25, points: 15 },
        tour_started: { experience: 20, points: 15 },
        tour_completed: { experience: 50, points: 40 },
        seance_participated: { experience: 20, points: 15 },
        seance_completed: { experience: 35, points: 30 },
        audio_episode_started: { experience: 10, points: 8 },
        audio_episode_completed: { experience: 20, points: 18 },
        achievement_unlocked: { experience: 50, points: 20 },
        daily_login: { experience: 5, points: 2 }
    };

    let rewards = baseRewards[activityType] || { experience: 0, points: 0 };

    // Apply multipliers based on difficulty or other factors
    if (data.difficulty) {
        const multipliers = { easy: 1, medium: 1.5, hard: 2, nightmare: 3 };
        const multiplier = multipliers[data.difficulty] || 1;
        rewards.experience = Math.floor(rewards.experience * multiplier);
        rewards.points = Math.floor(rewards.points * multiplier);
    }

    return rewards;
}

// Helper function to update user statistics
function updateUserStatistics(user, activityType, data) {
    switch (activityType) {
        case 'story_read':
        case 'story_completed':
            if (data.readingTime) {
                user.statistics.readingTime += data.readingTime;
                user.statistics.totalTimeSpent += data.readingTime;
            }
            break;
        case 'tour_completed':
            user.statistics.toursCompleted += 1;
            if (data.duration) {
                user.statistics.totalTimeSpent += data.duration;
            }
            break;
        case 'seance_participated':
        case 'seance_completed':
            user.statistics.seancesAttended += 1;
            if (data.duration) {
                user.statistics.totalTimeSpent += data.duration;
            }
            break;
        case 'audio_episode_completed':
            user.statistics.audioEpisodesListened += 1;
            if (data.duration) {
                user.statistics.totalTimeSpent += data.duration;
            }
            break;
    }
    
    user.statistics.activitiesCompleted += 1;
}

module.exports = router;