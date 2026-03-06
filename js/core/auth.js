/**
 * Horror Website Authentication System
 * Handles user registration, login, and session management
 */

class HorrorAuth {
    constructor() {
        this.currentUser = null;
        this.tokenKey = 'horror_auth_token';
        this.userKey = 'horror_user_data';
        this.baseURL = 'http://localhost:3000/api'; // Backend URL
        this.useBackend = false; // Will be set to true if backend is available
        this.init();
    }

    async init() {
        // Check if backend is available
        await this.checkBackendAvailability();
        
        // Check for existing session on page load
        this.loadSession();
        this.setupEventListeners();
    }

    /**
     * Check if backend server is available
     */
    async checkBackendAvailability() {
        try {
            const response = await fetch(`${this.baseURL}/health`, {
                method: 'GET',
                timeout: 3000
            });
            
            if (response.ok) {
                this.useBackend = true;
                console.log('🎃 Backend server detected - using server authentication');
            }
        } catch (error) {
            this.useBackend = false;
            console.log('👻 Backend not available - using local authentication');
        }
    }

    /**
     * Generate a simple JWT-like token for demo purposes
     * In production, this would be handled by a backend service
     */
    generateToken(userData) {
        const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
        const payload = btoa(JSON.stringify({
            userId: userData.userId,
            username: userData.username,
            exp: Date.now() + (24 * 60 * 60 * 1000) // 24 hours
        }));
        const signature = btoa(`${header}.${payload}.horror_secret`);
        return `${header}.${payload}.${signature}`;
    }

    /**
     * Validate token expiration
     */
    isTokenValid(token) {
        try {
            const parts = token.split('.');
            const payload = JSON.parse(atob(parts[1]));
            return payload.exp > Date.now();
        } catch (error) {
            return false;
        }
    }

    /**
     * Register a new user
     */
    async register(username, email, password) {
        if (this.useBackend) {
            return await this.registerWithBackend(username, email, password);
        } else {
            return await this.registerLocally(username, email, password);
        }
    }

    /**
     * Register with backend server
     */
    async registerWithBackend(username, email, password) {
        try {
            const response = await fetch(`${this.baseURL}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, email, password })
            });

            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || 'Registration failed');
            }

            // Store token and user data
            localStorage.setItem(this.tokenKey, data.token);
            localStorage.setItem(this.userKey, JSON.stringify(data.user));
            
            this.currentUser = data.user;
            this.onAuthStateChange('register', this.currentUser);

            return { success: true, user: data.user };
        } catch (error) {
            console.error('Backend registration error:', error);
            throw new Error(error.message || 'Registration failed');
        }
    }

    /**
     * Register locally (fallback)
     */
    async registerLocally(username, email, password) {
        try {
            // Check if user already exists
            const existingUsers = JSON.parse(localStorage.getItem('horror_users') || '[]');
            if (existingUsers.find(user => user.email === email || user.username === username)) {
                throw new Error('User already exists');
            }

            // Create new user
            const userId = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            const userData = {
                userId,
                username,
                email,
                createdAt: new Date().toISOString(),
                lastActive: new Date().toISOString(),
                preferences: {
                    soundEnabled: true,
                    autoSave: true,
                    notifications: true,
                    theme: 'dark'
                },
                statistics: {
                    totalTimeSpent: 0,
                    activitiesCompleted: 0,
                    storiesRead: 0,
                    achievementsUnlocked: 0,
                    scarePoints: 0,
                    horrorLevel: 1,
                    experience: 0
                },
                achievements: [],
                progress: {},
                conversations: [],
                tourProgress: {},
                audioProgress: {}
            };

            // Save user to storage
            existingUsers.push(userData);
            localStorage.setItem('horror_users', JSON.stringify(existingUsers));

            // Generate token and set session
            const token = this.generateToken(userData);
            localStorage.setItem(this.tokenKey, token);
            localStorage.setItem(this.userKey, JSON.stringify(userData));
            
            this.currentUser = userData;
            this.onAuthStateChange('register', userData);

            return { success: true, user: userData };
        } catch (error) {
            throw new Error(error.message);
        }
    }

    /**
     * Login existing user
     */
    async login(email, password) {
        if (this.useBackend) {
            return await this.loginWithBackend(email, password);
        } else {
            return await this.loginLocally(email, password);
        }
    }

    /**
     * Login with backend server
     */
    async loginWithBackend(email, password) {
        try {
            const response = await fetch(`${this.baseURL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || 'Login failed');
            }

            // Store token and user data
            localStorage.setItem(this.tokenKey, data.token);
            localStorage.setItem(this.userKey, JSON.stringify(data.user));
            
            this.currentUser = data.user;
            this.onAuthStateChange('login', this.currentUser);

            return { success: true, user: data.user };
        } catch (error) {
            console.error('Backend login error:', error);
            throw new Error(error.message || 'Login failed');
        }
    }

    /**
     * Login locally (fallback)
     */
    async loginLocally(email, password) {
        try {
            const existingUsers = JSON.parse(localStorage.getItem('horror_users') || '[]');
            const user = existingUsers.find(u => u.email === email);
            
            if (!user) {
                throw new Error('User not found');
            }

            // Update last active
            user.lastActive = new Date().toISOString();
            
            // Update user in storage
            const userIndex = existingUsers.findIndex(u => u.userId === user.userId);
            existingUsers[userIndex] = user;
            localStorage.setItem('horror_users', JSON.stringify(existingUsers));

            // Generate token and set session
            const token = this.generateToken(user);
            localStorage.setItem(this.tokenKey, token);
            localStorage.setItem(this.userKey, JSON.stringify(user));
            
            this.currentUser = user;
            this.onAuthStateChange('login', user);

            return { success: true, user };
        } catch (error) {
            throw new Error(error.message);
        }
    }

    /**
     * Logout current user
     */
    async logout() {
        if (this.useBackend && this.currentUser) {
            try {
                await fetch(`${this.baseURL}/auth/logout`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem(this.tokenKey)}`
                    }
                });
            } catch (error) {
                console.error('Backend logout error:', error);
            }
        }

        localStorage.removeItem(this.tokenKey);
        localStorage.removeItem(this.userKey);
        this.currentUser = null;
        this.onAuthStateChange('logout', null);
    }

    /**
     * Load existing session
     */
    loadSession() {
        const token = localStorage.getItem(this.tokenKey);
        const userData = localStorage.getItem(this.userKey);

        if (token && userData && this.isTokenValid(token)) {
            try {
                this.currentUser = JSON.parse(userData);
                this.onAuthStateChange('session_loaded', this.currentUser);
            } catch (error) {
                this.logout();
            }
        }
    }

    /**
     * Get current user
     */
    getCurrentUser() {
        return this.currentUser;
    }

    /**
     * Check if user is authenticated
     */
    isAuthenticated() {
        return this.currentUser !== null;
    }

    /**
     * Update user data
     */
    updateUser(updates) {
        if (!this.currentUser) return false;

        // Merge updates
        this.currentUser = { ...this.currentUser, ...updates };
        this.currentUser.lastActive = new Date().toISOString();

        // Update in storage
        localStorage.setItem(this.userKey, JSON.stringify(this.currentUser));
        
        // Update in users array
        const existingUsers = JSON.parse(localStorage.getItem('horror_users') || '[]');
        const userIndex = existingUsers.findIndex(u => u.userId === this.currentUser.userId);
        if (userIndex !== -1) {
            existingUsers[userIndex] = this.currentUser;
            localStorage.setItem('horror_users', JSON.stringify(existingUsers));
        }

        this.onAuthStateChange('user_updated', this.currentUser);
        return true;
    }

    /**
     * Setup event listeners for auth forms
     */
    setupEventListeners() {
        // Login form
        document.addEventListener('submit', (e) => {
            if (e.target.id === 'horror-login-form') {
                e.preventDefault();
                this.handleLoginForm(e.target);
            }
        });

        // Register form
        document.addEventListener('submit', (e) => {
            if (e.target.id === 'horror-register-form') {
                e.preventDefault();
                this.handleRegisterForm(e.target);
            }
        });

        // Logout buttons
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('horror-logout-btn')) {
                e.preventDefault();
                this.logout();
            }
        });
    }

    /**
     * Handle login form submission
     */
    async handleLoginForm(form) {
        const formData = new FormData(form);
        const email = formData.get('email');
        const password = formData.get('password');

        const result = await this.login(email, password);
        
        if (result.success) {
            this.showMessage('Welcome back to the darkness...', 'success');
            this.hideAuthModal();
        } else {
            this.showMessage(result.error, 'error');
        }
    }

    /**
     * Handle register form submission
     */
    async handleRegisterForm(form) {
        const formData = new FormData(form);
        const username = formData.get('username');
        const email = formData.get('email');
        const password = formData.get('password');

        const result = await this.register(username, email, password);
        
        if (result.success) {
            this.showMessage('Your soul has been registered...', 'success');
            this.hideAuthModal();
        } else {
            this.showMessage(result.error, 'error');
        }
    }

    /**
     * Show authentication modal
     */
    showAuthModal(mode = 'login') {
        let modal = document.getElementById('horror-auth-modal');
        if (!modal) {
            modal = this.createAuthModal();
        }
        
        // Switch between login and register
        const loginForm = modal.querySelector('#horror-login-form');
        const registerForm = modal.querySelector('#horror-register-form');
        
        if (mode === 'login') {
            loginForm.style.display = 'block';
            registerForm.style.display = 'none';
        } else {
            loginForm.style.display = 'none';
            registerForm.style.display = 'block';
        }
        
        modal.style.display = 'block';
    }

    /**
     * Hide authentication modal
     */
    hideAuthModal() {
        const modal = document.getElementById('horror-auth-modal');
        if (modal) {
            modal.style.display = 'none';
        }
    }

    /**
     * Create authentication modal
     */
    createAuthModal() {
        const modal = document.createElement('div');
        modal.id = 'horror-auth-modal';
        modal.className = 'horror-modal';
        modal.innerHTML = `
            <div class="horror-modal-content">
                <span class="horror-close" onclick="horrorAuth.hideAuthModal()">&times;</span>
                
                <!-- Login Form -->
                <form id="horror-login-form" class="horror-auth-form">
                    <h2>Enter the Darkness</h2>
                    <div class="horror-form-group">
                        <input type="email" name="email" placeholder="Your Dark Email" required>
                    </div>
                    <div class="horror-form-group">
                        <input type="password" name="password" placeholder="Secret Incantation" required>
                    </div>
                    <button type="submit" class="horror-btn">Enter</button>
                    <p class="horror-auth-switch">
                        New to the darkness? 
                        <a href="#" onclick="horrorAuth.showAuthModal('register')">Join us</a>
                    </p>
                </form>

                <!-- Register Form -->
                <form id="horror-register-form" class="horror-auth-form" style="display: none;">
                    <h2>Join the Darkness</h2>
                    <div class="horror-form-group">
                        <input type="text" name="username" placeholder="Your Dark Name" required>
                    </div>
                    <div class="horror-form-group">
                        <input type="email" name="email" placeholder="Your Dark Email" required>
                    </div>
                    <div class="horror-form-group">
                        <input type="password" name="password" placeholder="Secret Incantation" required>
                    </div>
                    <button type="submit" class="horror-btn">Join</button>
                    <p class="horror-auth-switch">
                        Already one of us? 
                        <a href="#" onclick="horrorAuth.showAuthModal('login')">Enter</a>
                    </p>
                </form>
            </div>
        `;
        
        document.body.appendChild(modal);
        return modal;
    }

    /**
     * Show message to user
     */
    showMessage(message, type = 'info') {
        // Create or update message element
        let messageEl = document.getElementById('horror-message');
        if (!messageEl) {
            messageEl = document.createElement('div');
            messageEl.id = 'horror-message';
            messageEl.className = 'horror-message';
            document.body.appendChild(messageEl);
        }

        messageEl.textContent = message;
        messageEl.className = `horror-message horror-message-${type}`;
        messageEl.style.display = 'block';

        // Auto-hide after 3 seconds
        setTimeout(() => {
            messageEl.style.display = 'none';
        }, 3000);
    }

    /**
     * Auth state change callback
     */
    onAuthStateChange(event, user) {
        // Dispatch custom event
        document.dispatchEvent(new CustomEvent('horrorAuthStateChange', {
            detail: { event, user }
        }));

        // Update UI elements
        this.updateAuthUI(user);
    }

    /**
     * Update authentication UI elements
     */
    updateAuthUI(user) {
        // Update login/logout buttons
        const loginBtns = document.querySelectorAll('.horror-login-btn');
        const logoutBtns = document.querySelectorAll('.horror-logout-btn');
        const userInfo = document.querySelectorAll('.horror-user-info');

        if (user) {
            // User is logged in
            loginBtns.forEach(btn => btn.style.display = 'none');
            logoutBtns.forEach(btn => btn.style.display = 'inline-block');
            userInfo.forEach(info => {
                info.style.display = 'inline-block';
                info.textContent = user.username;
            });
        } else {
            // User is logged out
            loginBtns.forEach(btn => btn.style.display = 'inline-block');
            logoutBtns.forEach(btn => btn.style.display = 'none');
            userInfo.forEach(info => info.style.display = 'none');
        }
    }
}

// Initialize global auth instance
const horrorAuth = new HorrorAuth();

// Export for module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = HorrorAuth;
}