# Horror Website Backend API

A comprehensive backend system for the Horror Website Profile System, providing user authentication, profile management, activity tracking, and achievement systems.

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### Installation

1. **Clone and setup**
```bash
cd backend
npm install
```

2. **Environment Configuration**
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. **Start MongoDB**
```bash
# Using MongoDB service
sudo systemctl start mongod

# Or using Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

4. **Run the server**
```bash
# Development mode
npm run dev

# Production mode
npm start
```

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile
- `POST /api/auth/logout` - Logout user

### Profile Management
- `GET /api/profile/stats` - Get user statistics
- `POST /api/profile/activity` - Record user activity
- `POST /api/profile/reading-progress` - Update reading progress
- `GET /api/profile/leaderboard` - Get leaderboard data
- `POST /api/profile/export` - Export profile data

### Achievements
- `GET /api/achievements` - Get all achievements
- `POST /api/achievements/unlock` - Unlock achievement
- `GET /api/achievements/user` - Get user achievements

## 🗄️ Database Schema

### User Model
```javascript
{
  username: String,
  email: String,
  password: String (hashed),
  profile: {
    displayName: String,
    avatar: String,
    bio: String,
    joinDate: Date,
    lastActive: Date
  },
  horrorLevel: {
    level: Number,
    experience: Number,
    levelName: String
  },
  scarePoints: {
    current: Number,
    totalEarned: Number,
    totalSpent: Number
  },
  statistics: {
    storiesRead: Number,
    readingTime: Number,
    toursCompleted: Number,
    seancesAttended: Number,
    // ... more stats
  },
  achievements: [AchievementSchema],
  readingProgress: [ProgressSchema],
  activityHistory: [ActivitySchema],
  preferences: PreferencesSchema
}
```

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```javascript
Authorization: Bearer <your_jwt_token>
```

## 📊 Activity Tracking

### Recording Activities
```javascript
POST /api/profile/activity
{
  "activityType": "story_completed",
  "activityData": {
    "storyTitle": "The Last Text Message",
    "category": "Modern Horror",
    "readingTime": 360,
    "difficulty": "medium"
  }
}
```

### Activity Types
- `story_read` - User started reading a story
- `story_completed` - User finished a story
- `tour_started` - User started a virtual tour
- `tour_completed` - User completed a virtual tour
- `seance_participated` - User joined a séance
- `seance_completed` - User completed a séance
- `audio_episode_started` - User started an audio episode
- `audio_episode_completed` - User finished an audio episode
- `achievement_unlocked` - User unlocked an achievement

## 🏆 Level System

### Horror Knowledge Levels
1. **Novice** (0-99 XP)
2. **Curious** (100-249 XP)
3. **Brave** (250-499 XP)
4. **Fearless** (500-999 XP)
5. **Veteran** (1000-1999 XP)
6. **Expert** (2000-3999 XP)
7. **Master** (4000-7999 XP)
8. **Nightmare** (8000-15999 XP)
9. **Legend** (16000-31999 XP)
10. **Immortal** (32000+ XP)

### Experience Points
- Story Read: 10 XP
- Story Completed: 25 XP
- Tour Completed: 50 XP
- Séance Completed: 35 XP
- Achievement Unlocked: 50 XP
- Daily Login: 5 XP

## ⚡ Scare Points System

### Earning Points
- Story Completed: 15 points
- Tour Completed: 40 points
- Séance Completed: 30 points
- Achievement Unlocked: 20 points
- Daily Login: 2-20 points (based on streak)

### Spending Points
Points can be spent on:
- Exclusive content access
- Special avatar items
- Bonus story unlocks
- Premium features

## 🔄 Real-time Updates

The backend uses Socket.io for real-time updates:

```javascript
// Client-side connection
const socket = io('http://localhost:3000');
socket.emit('join_profile', userId);

// Listen for updates
socket.on('activity_recorded', (data) => {
  // Update UI with new stats
});
```

## 🛡️ Security Features

- Password hashing with bcrypt
- JWT token authentication
- Rate limiting
- Input validation with Joi
- CORS protection
- Helmet security headers
- MongoDB injection protection

## 📈 Performance

- Database indexing on frequently queried fields
- Pagination for large datasets
- Efficient aggregation pipelines
- Connection pooling
- Response caching (optional)

## 🧪 Testing

```bash
# Run tests
npm test

# Run with coverage
npm run test:coverage
```

## 🚀 Deployment

### Environment Variables
Set these in production:
- `NODE_ENV=production`
- `MONGODB_URI=your_production_mongodb_uri`
- `JWT_SECRET=your_secure_jwt_secret`
- `FRONTEND_URL=your_frontend_domain`

### Docker Deployment
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

## 📝 API Response Format

### Success Response
```javascript
{
  "message": "Success message",
  "data": { /* response data */ }
}
```

### Error Response
```javascript
{
  "error": "Error type",
  "message": "Detailed error message"
}
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details