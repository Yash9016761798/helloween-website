/**
 * Authentication Routes
 * Handles user registration, login, and JWT token management
 */

const express = require('express');
const jwt = require('jsonwebtoken');
const Joi = require('joi');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Validation schemas
const registerSchema = Joi.object({
    username: Joi.string().alphanum().min(3).max(30).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required()
});

const loginSchema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
});

// Generate JWT token
const generateToken = (userId) => {
    return jwt.sign(
        { userId }, 
        process.env.JWT_SECRET || 'horror_secret_key', 
        { expiresIn: '7d' }
    );
};

// @route   POST /api/auth/register
// @desc    Register new user
// @access  Public
router.post('/register', async (req, res) => {
    try {
        // Validate input
        const { error } = registerSchema.validate(req.body);
        if (error) {
            return res.status(400).json({ 
                error: 'Validation failed', 
                details: error.details[0].message 
            });
        }

        const { username, email, password } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({ 
            $or: [{ email }, { username }] 
        });
        
        if (existingUser) {
            return res.status(400).json({ 
                error: 'User already exists',
                message: 'Username or email is already taken'
            });
        }

        // Create new user
        const user = new User({
            username,
            email,
            password
        });

        await user.save();

        // Generate token
        const token = generateToken(user._id);

        // Return user data (excluding password)
        const userData = {
            id: user._id,
            username: user.username,
            email: user.email,
            profile: user.profile,
            horrorLevel: user.horrorLevel,
            scarePoints: user.scarePoints,
            statistics: user.statistics
        };

        res.status(201).json({
            message: '🎃 Welcome to the horror realm!',
            token,
            user: userData
        });

    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ 
            error: 'Registration failed', 
            message: error.message 
        });
    }
});

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', async (req, res) => {
    try {
        // Validate input
        const { error } = loginSchema.validate(req.body);
        if (error) {
            return res.status(400).json({ 
                error: 'Validation failed', 
                details: error.details[0].message 
            });
        }

        const { email, password } = req.body;

        // Find user by email
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ 
                error: 'Invalid credentials',
                message: 'Email or password is incorrect'
            });
        }

        // Check password
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({ 
                error: 'Invalid credentials',
                message: 'Email or password is incorrect'
            });
        }

        // Update last active and login streak
        const now = new Date();
        const lastLogin = user.statistics.lastLoginDate;
        
        if (lastLogin) {
            const daysDiff = Math.floor((now - lastLogin) / (1000 * 60 * 60 * 24));
            if (daysDiff === 1) {
                // Consecutive day login
                user.statistics.loginStreak += 1;
            } else if (daysDiff > 1) {
                // Streak broken
                user.statistics.loginStreak = 1;
            }
            // Same day login doesn't change streak
        } else {
            // First login
            user.statistics.loginStreak = 1;
        }
        
        user.statistics.lastLoginDate = now;
        user.profile.lastActive = now;
        
        // Award daily login points
        const dailyPoints = Math.min(5 + user.statistics.loginStreak, 20);
        user.addScarePoints(dailyPoints, 'daily_login');
        
        await user.save();

        // Generate token
        const token = generateToken(user._id);

        // Return user data (excluding password)
        const userData = {
            id: user._id,
            username: user.username,
            email: user.email,
            profile: user.profile,
            horrorLevel: user.horrorLevel,
            scarePoints: user.scarePoints,
            statistics: user.statistics,
            levelProgress: user.levelProgress
        };

        res.json({
            message: `👻 Welcome back, ${user.username}!`,
            token,
            user: userData,
            dailyBonus: {
                points: dailyPoints,
                streak: user.statistics.loginStreak
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ 
            error: 'Login failed', 
            message: error.message 
        });
    }
});

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', auth, async (req, res) => {
    try {
        const user = await User.findById(req.userId).select('-password');
        if (!user) {
            return res.status(404).json({ 
                error: 'User not found' 
            });
        }

        // Update last active
        await user.updateLastActive();

        res.json({
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                profile: user.profile,
                horrorLevel: user.horrorLevel,
                scarePoints: user.scarePoints,
                statistics: user.statistics,
                achievements: user.achievements,
                preferences: user.preferences,
                levelProgress: user.levelProgress
            }
        });

    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({ 
            error: 'Failed to get user data', 
            message: error.message 
        });
    }
});

// @route   PUT /api/auth/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', auth, async (req, res) => {
    try {
        const user = await User.findById(req.userId);
        if (!user) {
            return res.status(404).json({ 
                error: 'User not found' 
            });
        }

        // Update allowed fields
        const allowedUpdates = ['displayName', 'avatar', 'bio'];
        const updates = {};
        
        allowedUpdates.forEach(field => {
            if (req.body[field] !== undefined) {
                updates[`profile.${field}`] = req.body[field];
            }
        });

        // Update preferences if provided
        if (req.body.preferences) {
            Object.keys(req.body.preferences).forEach(key => {
                if (user.preferences[key] !== undefined) {
                    updates[`preferences.${key}`] = req.body.preferences[key];
                }
            });
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.userId,
            { $set: updates },
            { new: true, runValidators: true }
        ).select('-password');

        res.json({
            message: 'Profile updated successfully',
            user: updatedUser
        });

    } catch (error) {
        console.error('Profile update error:', error);
        res.status(500).json({ 
            error: 'Failed to update profile', 
            message: error.message 
        });
    }
});

// @route   POST /api/auth/logout
// @desc    Logout user (client-side token removal)
// @access  Private
router.post('/logout', auth, async (req, res) => {
    try {
        // Update last active time
        await User.findByIdAndUpdate(req.userId, {
            'profile.lastActive': new Date()
        });

        res.json({ 
            message: '👋 Goodbye from the horror realm!' 
        });

    } catch (error) {
        console.error('Logout error:', error);
        res.status(500).json({ 
            error: 'Logout failed', 
            message: error.message 
        });
    }
});

module.exports = router;