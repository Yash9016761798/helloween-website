/**
 * Virtual Séance Room System
 * Handles real-time communication with AI spirits
 */

class SeanceRoom {
    constructor() {
        this.currentRoom = null;
        this.participants = new Map();
        this.messages = [];
        this.spirits = new Map();
        this.isConnected = false;
        this.userId = null;
        this.username = null;
        this.planchette = null;
        this.audioEnabled = true;
        this.conversationHistory = [];
        
        this.initializeSpirits();
        this.setupEventListeners();
    }

    /**
     * Initialize spirit personalities for different rooms
     */
    initializeSpirits() {
        this.spirits.set('victorian-manor', [
            {
                name: 'Lady Eleanor',
                personality: 'A refined Victorian lady who speaks in formal, elegant language. She died in 1887 and knows about high society, fashion, and proper etiquette.',
                traits: ['formal', 'elegant', 'knowledgeable about 1800s'],
                greeting: 'Good evening, dear souls. I am Lady Eleanor Whitmore. How may I assist you from beyond the veil?'
            },
            {
                name: 'Butler Jameson',
                personality: 'A loyal butler who served the manor for 40 years. He is helpful, knows all the manor secrets, and speaks with respect.',
                traits: ['helpful', 'secretive', 'respectful'],
                greeting: 'At your service, ladies and gentlemen. Jameson here, still tending to the manor\'s needs.'
            }
        ]);

        this.spirits.set('ancient-crypt', [
            {
                name: 'Ancient Oracle',
                personality: 'An ancient spirit with vast wisdom who speaks in cryptic riddles and knows about the past and future.',
                traits: ['wise', 'cryptic', 'prophetic'],
                greeting: 'The mists part... I sense seekers of knowledge. The Oracle awakens to your call.'
            },
            {
                name: 'Forgotten Monk',
                personality: 'A medieval monk who spent his life in prayer and study. He speaks of faith, knowledge, and ancient texts.',
                traits: ['religious', 'scholarly', 'peaceful'],
                greeting: 'Blessings upon you, children. Brother Marcus speaks from the eternal library.'
            }
        ]);

        this.spirits.set('witch-cottage', [
            {
                name: 'Morgana the Wise',
                personality: 'A powerful witch who knows about herbs, spells, and natural magic. She is mysterious but helpful.',
                traits: ['magical', 'mysterious', 'nature-loving'],
                greeting: 'The cauldron bubbles... Morgana senses your presence. What magic do you seek?'
            }
        ]);

        this.spirits.set('haunted-asylum', [
            {
                name: 'Dr. Blackwood',
                personality: 'The former head doctor who is now tormented by his past mistakes. He speaks of medicine and regret.',
                traits: ['tormented', 'medical', 'regretful'],
                greeting: 'The treatments... they were wrong... Dr. Blackwood still walks these halls.'
            },
            {
                name: 'Nurse Catherine',
                personality: 'A kind nurse who tried to help patients. She is caring and speaks of healing and compassion.',
                traits: ['caring', 'healing', 'compassionate'],
                greeting: 'Don\'t be afraid, dear ones. Nurse Catherine is here to help, even now.'
            }
        ]);

        this.spirits.set('pirate-ship', [
            {
                name: 'Captain Bloodbeard',
                personality: 'A fierce pirate captain who speaks of adventure, treasure, and the high seas. Uses pirate slang.',
                traits: ['adventurous', 'treasure-seeking', 'nautical'],
                greeting: 'Ahoy there, landlubbers! Captain Bloodbeard at yer service. What brings ye to me ship?'
            }
        ]);

        this.spirits.set('medieval-castle', [
            {
                name: 'Sir Gareth',
                personality: 'A noble knight who speaks of honor, chivalry, and medieval times. He is brave and honorable.',
                traits: ['honorable', 'brave', 'chivalrous'],
                greeting: 'Hail and well met! Sir Gareth of Ravenshollow stands ready to serve.'
            },
            {
                name: 'Princess Isabelle',
                personality: 'A medieval princess who knows about court intrigue, romance, and royal life.',
                traits: ['royal', 'romantic', 'political'],
                greeting: 'Greetings, noble visitors. Princess Isabelle welcomes you to her eternal court.'
            }
        ]);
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
                this.username = user.username;
            }
        });

        // Setup planchette movement
        this.setupPlanchette();
    }

    /**
     * Initialize séance page
     */
    async initialize() {
        try {
            // Check authentication
            const user = horrorAuth.getCurrentUser();
            if (user) {
                this.userId = user.userId;
                this.username = user.username;
            } else {
                // Show guest mode or redirect to login
                this.username = 'Guest_' + Math.random().toString(36).substr(2, 5);
                this.userId = 'guest_' + Date.now();
            }

            // Initialize Ouija board
            this.initializeOuijaBoard();
            
            // Update participant counts (simulated)
            this.updateParticipantCounts();
            
            // Setup periodic updates
            setInterval(() => this.updateParticipantCounts(), 30000);
            
        } catch (error) {
            console.error('Failed to initialize séance room:', error);
            this.showError('Failed to connect to the spirit realm');
        }
    }

    /**
     * Initialize Ouija board letters and numbers
     */
    initializeOuijaBoard() {
        const alphabet = document.getElementById('ouijaAlphabet');
        const numbers = document.getElementById('ouijaNumbers');
        
        // Create alphabet
        const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
        alphabet.innerHTML = letters.map(letter => 
            `<div class="ouija-letter" data-letter="${letter}">${letter}</div>`
        ).join('');
        
        // Create numbers
        const nums = '1234567890'.split('');
        numbers.innerHTML = nums.map(num => 
            `<div class="ouija-number" data-number="${num}">${num}</div>`
        ).join('');
        
        // Add click handlers
        document.querySelectorAll('.ouija-letter, .ouija-number').forEach(element => {
            element.addEventListener('click', () => {
                this.highlightOuijaElement(element);
            });
        });
    }

    /**
     * Setup planchette movement
     */
    setupPlanchette() {
        this.planchette = document.getElementById('planchette');
        if (this.planchette) {
            // Initial position
            this.planchette.style.left = '50%';
            this.planchette.style.top = '50%';
            
            // Make draggable (optional feature)
            this.planchette.addEventListener('mousedown', (e) => {
                this.isDragging = true;
                this.dragOffset = {
                    x: e.clientX - this.planchette.offsetLeft,
                    y: e.clientY - this.planchette.offsetTop
                };
            });
            
            document.addEventListener('mousemove', (e) => {
                if (this.isDragging) {
                    const board = document.querySelector('.ouija-board');
                    const rect = board.getBoundingClientRect();
                    const x = e.clientX - rect.left - this.dragOffset.x;
                    const y = e.clientY - rect.top - this.dragOffset.y;
                    
                    this.planchette.style.left = Math.max(0, Math.min(rect.width - 40, x)) + 'px';
                    this.planchette.style.top = Math.max(0, Math.min(rect.height - 40, y)) + 'px';
                }
            });
            
            document.addEventListener('mouseup', () => {
                this.isDragging = false;
            });
        }
    }

    /**
     * Join a séance room
     */
    async joinRoom(roomId) {
        try {
            this.currentRoom = roomId;
            
            // Hide room selection, show séance room
            document.getElementById('roomSelection').style.display = 'none';
            document.getElementById('seanceRoom').style.display = 'grid';
            
            // Update room info
            const roomNames = {
                'victorian-manor': '🏚️ Victorian Manor',
                'ancient-crypt': '⚰️ Ancient Crypt',
                'witch-cottage': '🧙‍♀️ Witch\'s Cottage',
                'haunted-asylum': '🏥 Haunted Asylum',
                'pirate-ship': '🏴‍☠️ Ghost Ship',
                'medieval-castle': '🏰 Medieval Castle'
            };
            
            document.getElementById('currentRoomName').textContent = roomNames[roomId] || 'Séance Room';
            document.getElementById('connectionStatus').textContent = 'Connected to the spirit realm';
            
            // Add user to participants
            this.participants.set(this.userId, {
                username: this.username,
                joinedAt: new Date(),
                isActive: true
            });
            
            // Simulate other participants joining/leaving
            this.simulateMultiUserSession();
            
            this.updateParticipantsList();
            
            // Load conversation history if returning to room
            await this.loadConversationHistory(roomId);
            
            // Show welcome message from spirits
            await this.showSpiritGreeting();
            
            // Start session activity simulation
            this.startSessionActivity();
            
            // Award experience and points for joining
            if (horrorProfile.getCurrentProfile()) {
                await horrorProfile.awardExperience('seance_participated');
                await horrorProfile.awardScarePoints('seance_participated');
            }
            
            this.isConnected = true;
            
        } catch (error) {
            console.error('Failed to join room:', error);
            this.showError('Failed to enter the séance room');
        }
    }

    /**
     * Simulate multi-user session with other participants
     */
    simulateMultiUserSession() {
        // Add some simulated participants
        const simulatedUsers = [
            'MysticMary', 'GhostHunter42', 'SpiritSeeker', 'DarkSoul88', 
            'MediumMike', 'CrystalBall', 'NightOwl', 'PhantomPhil'
        ];
        
        // Add 2-4 random participants
        const participantCount = Math.floor(Math.random() * 3) + 2;
        const selectedUsers = simulatedUsers
            .sort(() => 0.5 - Math.random())
            .slice(0, participantCount);
        
        selectedUsers.forEach((username, index) => {
            const userId = `sim_${username}_${Date.now()}`;
            this.participants.set(userId, {
                username: username,
                joinedAt: new Date(Date.now() - Math.random() * 300000), // Joined up to 5 min ago
                isActive: Math.random() > 0.3, // 70% chance of being active
                isSimulated: true
            });
        });
    }

    /**
     * Start session activity simulation
     */
    startSessionActivity() {
        // Simulate occasional participant activity
        this.activityInterval = setInterval(() => {
            if (Math.random() < 0.3) { // 30% chance every 30 seconds
                this.simulateParticipantActivity();
            }
        }, 30000);
        
        // Simulate participant joining/leaving occasionally
        this.participantInterval = setInterval(() => {
            if (Math.random() < 0.2) { // 20% chance every 60 seconds
                this.simulateParticipantChange();
            }
        }, 60000);
    }

    /**
     * Simulate participant activity
     */
    simulateParticipantActivity() {
        const simulatedParticipants = Array.from(this.participants.values())
            .filter(p => p.isSimulated && p.isActive);
        
        if (simulatedParticipants.length === 0) return;
        
        const participant = simulatedParticipants[Math.floor(Math.random() * simulatedParticipants.length)];
        
        // Simulate typing indicator
        this.showSimulatedTyping(participant.username);
        
        // Show a simulated message after delay
        setTimeout(() => {
            this.hideTypingIndicator();
            const messages = [
                "I sense a presence...",
                "The energy in this room is strong",
                "Did anyone else feel that?",
                "The spirits are very active tonight",
                "I'm getting chills...",
                "Something just moved!",
                "The temperature just dropped"
            ];
            
            const message = messages[Math.floor(Math.random() * messages.length)];
            this.addMessage('user', participant.username, message);
        }, 2000 + Math.random() * 3000);
    }

    /**
     * Simulate participant joining or leaving
     */
    simulateParticipantChange() {
        if (Math.random() < 0.5) {
            // Someone joins
            const newUsers = ['SpiritWhisperer', 'GhostlyGrace', 'MysticMoon', 'ShadowSeeker'];
            const username = newUsers[Math.floor(Math.random() * newUsers.length)];
            const userId = `sim_${username}_${Date.now()}`;
            
            this.participants.set(userId, {
                username: username,
                joinedAt: new Date(),
                isActive: true,
                isSimulated: true
            });
            
            this.addMessage('system', 'Spirit Guide', `${username} has joined the séance circle.`);
        } else {
            // Someone leaves
            const simulatedParticipants = Array.from(this.participants.entries())
                .filter(([id, p]) => p.isSimulated);
            
            if (simulatedParticipants.length > 1) {
                const [userId, participant] = simulatedParticipants[Math.floor(Math.random() * simulatedParticipants.length)];
                this.participants.delete(userId);
                this.addMessage('system', 'Spirit Guide', `${participant.username} has left the séance circle.`);
            }
        }
        
        this.updateParticipantsList();
    }

    /**
     * Show simulated typing indicator
     */
    showSimulatedTyping(username) {
        const indicator = document.getElementById('typingIndicator');
        indicator.textContent = `${username} is communicating...`;
        indicator.style.display = 'block';
    }

    /**
     * Load conversation history for returning users
     */
    async loadConversationHistory(roomId) {
        if (!this.userId) return;
        
        try {
            const conversations = await horrorStorage.getConversations(this.userId);
            const roomConversations = conversations.filter(c => c.roomId === roomId);
            
            if (roomConversations.length > 0) {
                // Get the most recent conversation from the last 24 hours
                const recentConversation = roomConversations
                    .filter(c => new Date() - new Date(c.endTime) < 24 * 60 * 60 * 1000)
                    .sort((a, b) => new Date(b.endTime) - new Date(a.endTime))[0];
                
                if (recentConversation && recentConversation.messages.length > 1) {
                    // Show a summary of the last conversation
                    const lastMessages = recentConversation.messages.slice(-3);
                    this.addMessage('system', 'Spirit Guide', 
                        `Welcome back to the ${roomId.replace('-', ' ')}. The spirits remember your last visit...`);
                    
                    // Show last few messages as "echoes"
                    lastMessages.forEach((msg, index) => {
                        setTimeout(() => {
                            this.addMessage('echo', `Echo: ${msg.sender}`, `"${msg.text}"`);
                        }, (index + 1) * 1000);
                    });
                }
            }
        } catch (error) {
            console.error('Failed to load conversation history:', error);
        }
    }

    /**
     * Show spirit greeting when entering room
     */
    async showSpiritGreeting() {
        const roomSpirits = this.spirits.get(this.currentRoom);
        if (roomSpirits && roomSpirits.length > 0) {
            const spirit = roomSpirits[Math.floor(Math.random() * roomSpirits.length)];
            
            setTimeout(() => {
                this.addMessage('spirit', spirit.name, spirit.greeting);
                this.animatePlanchette();
            }, 1000);
        }
    }

    /**
     * Send message to spirits
     */
    async sendMessage() {
        const input = document.getElementById('messageInput');
        const message = input.value.trim();
        
        if (!message || !this.isConnected) return;
        
        // Add user message
        this.addMessage('user', this.username, message);
        input.value = '';
        
        // Show typing indicator
        this.showTypingIndicator();
        
        // Get AI response
        try {
            const response = await this.getAIResponse(message);
            
            // Hide typing indicator
            this.hideTypingIndicator();
            
            // Add spirit response with delay for realism
            setTimeout(() => {
                this.addMessage('spirit', response.spiritName, response.message);
                this.animatePlanchette();
                this.playSpookySound();
            }, 1000 + Math.random() * 2000);
            
        } catch (error) {
            console.error('Failed to get AI response:', error);
            this.hideTypingIndicator();
            
            // Fallback response
            setTimeout(() => {
                this.addMessage('spirit', 'Spirit Guide', 'The spirits are having trouble communicating... Please try again.');
            }, 1500);
        }
    }

    /**
     * Get AI response from spirits
     */
    async getAIResponse(userMessage) {
        const roomSpirits = this.spirits.get(this.currentRoom);
        if (!roomSpirits || roomSpirits.length === 0) {
            return {
                spiritName: 'Unknown Spirit',
                message: 'The spirits are silent...'
            };
        }
        
        // Select a spirit based on message content or randomly
        const spirit = this.selectAppropriateSpirit(userMessage, roomSpirits);
        
        // Create context for AI
        const context = this.buildAIContext(spirit, userMessage);
        
        // For now, use a simple response system
        // In production, this would call an actual AI API like OpenAI
        const response = await this.generateSpiritResponse(spirit, userMessage, context);
        
        return {
            spiritName: spirit.name,
            message: response
        };
    }

    /**
     * Select appropriate spirit based on message content
     */
    selectAppropriateSpirit(message, spirits) {
        const messageLower = message.toLowerCase();
        
        // Look for keywords that match spirit traits
        for (const spirit of spirits) {
            for (const trait of spirit.traits) {
                if (messageLower.includes(trait.toLowerCase()) || 
                    messageLower.includes(spirit.name.toLowerCase())) {
                    return spirit;
                }
            }
        }
        
        // Check for topic-based selection
        if (messageLower.includes('love') || messageLower.includes('romance')) {
            const romanticSpirit = spirits.find(s => s.traits.includes('romantic'));
            if (romanticSpirit) return romanticSpirit;
        }
        
        if (messageLower.includes('treasure') || messageLower.includes('gold')) {
            const pirateSpirit = spirits.find(s => s.traits.includes('treasure-seeking'));
            if (pirateSpirit) return pirateSpirit;
        }
        
        if (messageLower.includes('future') || messageLower.includes('prophecy')) {
            const oracleSpirit = spirits.find(s => s.traits.includes('prophetic'));
            if (oracleSpirit) return oracleSpirit;
        }
        
        // Default to random spirit
        return spirits[Math.floor(Math.random() * spirits.length)];
    }

    /**
     * Build AI context for response generation
     */
    buildAIContext(spirit, userMessage) {
        return {
            spiritName: spirit.name,
            personality: spirit.personality,
            traits: spirit.traits,
            roomContext: this.currentRoom,
            conversationHistory: this.conversationHistory.slice(-5), // Last 5 messages
            userMessage: userMessage
        };
    }

    /**
     * Generate spirit response (simplified AI simulation)
     */
    async generateSpiritResponse(spirit, userMessage, context) {
        // This is a simplified response system
        // In production, this would call OpenAI API or similar
        
        const responses = this.getResponseTemplates(spirit, userMessage);
        let response = responses[Math.floor(Math.random() * responses.length)];
        
        // Add personality touches
        response = this.addPersonalityToResponse(response, spirit);
        
        // Store in conversation history
        this.conversationHistory.push({
            user: userMessage,
            spirit: response,
            spiritName: spirit.name,
            timestamp: new Date()
        });
        
        return response;
    }

    /**
     * Get response templates based on spirit and message
     */
    getResponseTemplates(spirit, userMessage) {
        const messageLower = userMessage.toLowerCase();
        
        // Question about the future
        if (messageLower.includes('future') || messageLower.includes('will')) {
            return [
                "The mists of time reveal... I see changes approaching in your path.",
                "The future is not set in stone, but I sense new opportunities ahead.",
                "Look to the signs around you, for they will guide your future steps.",
                "Time flows like a river, and I see currents of change in your destiny."
            ];
        }
        
        // Question about love
        if (messageLower.includes('love') || messageLower.includes('heart')) {
            return [
                "Love transcends the boundaries between worlds. Open your heart to possibilities.",
                "The heart knows truths that the mind cannot fathom. Trust in love's wisdom.",
                "I sense a connection forming... love may be closer than you think.",
                "Love is the strongest force in both the living world and beyond."
            ];
        }
        
        // Question about death or spirits
        if (messageLower.includes('death') || messageLower.includes('dead') || messageLower.includes('spirit')) {
            return [
                "Death is but a doorway to another realm. We spirits continue our journey.",
                "The boundary between life and death is thinner than most believe.",
                "We who have passed still watch over those we love. You are never alone.",
                "Death brings understanding that life cannot provide. Fear it not."
            ];
        }
        
        // Questions about the past
        if (messageLower.includes('past') || messageLower.includes('history')) {
            return [
                "The past echoes through eternity. What has been shapes what will be.",
                "I remember times long forgotten by the living world...",
                "History repeats itself in patterns that spirits can see clearly.",
                "The past holds lessons for those wise enough to listen."
            ];
        }
        
        // General responses based on spirit personality
        if (spirit.traits.includes('formal')) {
            return [
                "Indeed, that is a most intriguing inquiry. Allow me to consider...",
                "Your question is quite proper and deserves a thoughtful response.",
                "In my experience, both in life and beyond, such matters require careful consideration.",
                "How fascinating that you should ask. In my time, we believed..."
            ];
        }
        
        if (spirit.traits.includes('pirate') || spirit.traits.includes('nautical')) {
            return [
                "Arr, that be a fine question, matey! Let me tell ye what I know...",
                "Ahoy! In me sailing days, I learned that...",
                "Batten down the hatches! That reminds me of a tale from the high seas...",
                "Shiver me timbers! Ye be asking about something close to me ghostly heart!"
            ];
        }
        
        if (spirit.traits.includes('magical')) {
            return [
                "The ancient magics whisper to me... I sense the answer in the ethereal winds.",
                "By the power of the old ways, I divine that...",
                "The crystal ball grows cloudy, but I see... yes, I see...",
                "Magic flows through all things, and it tells me..."
            ];
        }
        
        // Default mysterious responses
        return [
            "The spirits whisper of mysteries beyond mortal understanding...",
            "From beyond the veil, I sense the answer you seek...",
            "The ethereal realm reveals truths to those who listen...",
            "Your question stirs the very fabric of the spirit world...",
            "I commune with the ancient wisdom to bring you guidance...",
            "The shadows part to reveal what you must know..."
        ];
    }

    /**
     * Add personality touches to response
     */
    addPersonalityToResponse(response, spirit) {
        // Add spirit-specific speech patterns
        if (spirit.traits.includes('formal')) {
            response = response.replace(/you/g, 'you, dear soul');
            response = response.replace(/I think/g, 'I do believe');
        }
        
        if (spirit.traits.includes('pirate')) {
            response = response.replace(/you/g, 'ye');
            response = response.replace(/your/g, 'yer');
            response = response.replace(/my/g, 'me');
        }
        
        if (spirit.traits.includes('religious')) {
            response = "Blessings upon you, child. " + response;
        }
        
        return response;
    }

    /**
     * Add message to chat
     */
    addMessage(type, sender, text) {
        const messagesContainer = document.getElementById('messagesContainer');
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}`;
        
        const now = new Date();
        const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        messageDiv.innerHTML = `
            <div class="message-header">
                <span class="message-sender">${HorrorUtils.sanitizeHTML(sender)}</span>
                <span class="message-time">${timeString}</span>
            </div>
            <div class="message-text">${HorrorUtils.sanitizeHTML(text)}</div>
        `;
        
        messagesContainer.appendChild(messageDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
        
        // Store message
        this.messages.push({
            type,
            sender,
            text,
            timestamp: now
        });
    }

    /**
     * Show typing indicator
     */
    showTypingIndicator() {
        document.getElementById('typingIndicator').style.display = 'block';
    }

    /**
     * Hide typing indicator
     */
    hideTypingIndicator() {
        document.getElementById('typingIndicator').style.display = 'none';
    }

    /**
     * Animate planchette movement
     */
    animatePlanchette() {
        if (!this.planchette) return;
        
        // Random movement animation
        const board = document.querySelector('.ouija-board');
        const rect = board.getBoundingClientRect();
        
        const targetX = Math.random() * (rect.width - 40);
        const targetY = Math.random() * (rect.height - 40);
        
        this.planchette.style.transition = 'all 2s ease-in-out';
        this.planchette.style.left = targetX + 'px';
        this.planchette.style.top = targetY + 'px';
        
        // Reset transition after animation
        setTimeout(() => {
            this.planchette.style.transition = 'all 0.5s ease';
        }, 2000);
    }

    /**
     * Highlight Ouija board element
     */
    highlightOuijaElement(element) {
        element.classList.add('active');
        setTimeout(() => {
            element.classList.remove('active');
        }, 1000);
        
        this.playSpookySound();
    }

    /**
     * Update participants list
     */
    updateParticipantsList() {
        const participantsList = document.getElementById('participantsList');
        const participantsArray = Array.from(this.participants.values());
        
        participantsList.innerHTML = `
            <strong>Participants:</strong>
            ${participantsArray.map(p => `<span class="participant">${HorrorUtils.sanitizeHTML(p.username)}</span>`).join('')}
        `;
    }

    /**
     * Update participant counts (simulated)
     */
    updateParticipantCounts() {
        const rooms = ['victorian', 'crypt', 'witch', 'asylum', 'pirate', 'castle'];
        rooms.forEach(room => {
            const count = Math.floor(Math.random() * 8) + 1; // 1-8 participants
            const element = document.getElementById(`${room}-participants`);
            if (element) {
                element.textContent = count;
            }
        });
    }

    /**
     * Play spooky sound effect
     */
    playSpookySound() {
        if (!this.audioEnabled) return;
        
        const sounds = ['whisper', 'creak', 'wind', 'bell'];
        const sound = sounds[Math.floor(Math.random() * sounds.length)];
        HorrorUtils.playSound(sound, 0.3);
    }

    /**
     * Toggle audio
     */
    toggleAudio() {
        this.audioEnabled = !this.audioEnabled;
        const btn = document.querySelector('.control-btn');
        btn.textContent = this.audioEnabled ? '🔊 Audio' : '🔇 Audio';
        
        HorrorUtils.showNotification(
            `Audio ${this.audioEnabled ? 'enabled' : 'disabled'}`,
            'info',
            2000
        );
    }

    /**
     * Save conversation
     */
    async saveConversation() {
        if (!this.userId || this.messages.length === 0) return;
        
        try {
            const conversation = {
                roomId: this.currentRoom,
                messages: this.messages,
                participants: Array.from(this.participants.values()),
                startTime: this.messages[0]?.timestamp,
                endTime: new Date(),
                spiritsSummoned: [...new Set(this.messages.filter(m => m.type === 'spirit').map(m => m.sender))]
            };
            
            await horrorStorage.saveConversation(this.userId, conversation);
            
            HorrorUtils.showNotification('Conversation saved to your profile!', 'success', 3000);
            
            // Award points for saving conversation
            if (horrorProfile.getCurrentProfile()) {
                await horrorProfile.awardScarePoints('seance_completed');
                await horrorProfile.awardExperience('seance_completed');
            }
            
        } catch (error) {
            console.error('Failed to save conversation:', error);
            HorrorUtils.showNotification('Failed to save conversation', 'error', 3000);
        }
    }

    /**
     * Leave room
     */
    leaveRoom() {
        // Save conversation before leaving
        if (this.messages.length > 1) {
            this.saveConversation();
        }
        
        // Clean up intervals
        if (this.activityInterval) {
            clearInterval(this.activityInterval);
            this.activityInterval = null;
        }
        
        if (this.participantInterval) {
            clearInterval(this.participantInterval);
            this.participantInterval = null;
        }
        
        // Reset state
        this.currentRoom = null;
        this.participants.clear();
        this.messages = [];
        this.conversationHistory = [];
        this.isConnected = false;
        
        // Show room selection
        document.getElementById('seanceRoom').style.display = 'none';
        document.getElementById('roomSelection').style.display = 'block';
        
        // Clear messages
        document.getElementById('messagesContainer').innerHTML = `
            <div class="message spirit">
                <div class="message-header">
                    <span class="message-sender">Spirit Guide</span>
                    <span class="message-time">Now</span>
                </div>
                <div class="message-text">
                    Welcome to the séance room. The spirits are gathering... 
                    Ask your questions and they shall answer.
                </div>
            </div>
        `;
        
        // Clear participants list
        document.getElementById('participantsList').innerHTML = '<strong>Participants:</strong>';
        
        // Hide typing indicator
        this.hideTypingIndicator();
        
        HorrorUtils.showNotification('You have left the séance room', 'info', 2000);
    }

    /**
     * Show error message
     */
    showError(message) {
        HorrorUtils.showNotification(message, 'error', 5000);
    }
}

// Global séance room instance
let seanceRoom = null;

// Global functions for HTML onclick handlers
function initializeSeancePage() {
    seanceRoom = new SeanceRoom();
    seanceRoom.initialize();
}

function joinRoom(roomId) {
    if (seanceRoom) {
        seanceRoom.joinRoom(roomId);
    }
}

function sendMessage() {
    if (seanceRoom) {
        seanceRoom.sendMessage();
    }
}

function toggleAudio() {
    if (seanceRoom) {
        seanceRoom.toggleAudio();
    }
}

function saveConversation() {
    if (seanceRoom) {
        seanceRoom.saveConversation();
    }
}

function leaveRoom() {
    if (seanceRoom) {
        seanceRoom.leaveRoom();
    }
}

// Export for module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SeanceRoom;
}