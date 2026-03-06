/**
 * Authentication Middleware
 * Verifies JWT tokens and protects routes
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
    try {
        // Get token from header
        const token = req.header('Authorization')?.replace('Bearer ', '');
        
        if (!token) {
            return res.status(401).json({ 
                error: 'Access denied', 
                message: 'No token provided' 
            });
        }

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'horror_secret_key');
        
        // Check if user exists and is active
        const user = await User.findById(decoded.userId).select('isActive');
        if (!user || !user.isActive) {
            return res.status(401).json({ 
                error: 'Access denied', 
                message: 'Invalid token or user not active' 
            });
        }

        // Add user ID to request
        req.userId = decoded.userId;
        next();

    } catch (error) {
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({ 
                error: 'Access denied', 
                message: 'Invalid token' 
            });
        }
        
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ 
                error: 'Access denied', 
                message: 'Token expired' 
            });
        }

        console.error('Auth middleware error:', error);
        res.status(500).json({ 
            error: 'Server error', 
            message: 'Authentication failed' 
        });
    }
};

module.exports = auth;