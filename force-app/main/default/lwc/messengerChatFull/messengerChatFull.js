import { LightningElement, track, api } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import saveChatTranscript from '@salesforce/apex/MessengerChatController.saveChatTranscript';
import initializeAgentSession from '@salesforce/apex/MessengerChatController.initializeAgentSession';
import getAgentRecommendation from '@salesforce/apex/MessengerChatController.getAgentRecommendation';
import endAgentSession from '@salesforce/apex/MessengerChatController.endAgentSession';
import uploadFile from '@salesforce/apex/MessengerChatController.uploadFile';
export default class MessengerChatFull extends LightningElement {
    @api agentName = 'Agent Hope';
    @api defaultDarkMode = false;
    @api welcomeMessage = 'Hello! How can I assist you today?';
    @api allowVoiceMode = false;
    @api defaultVoiceMode = false;
    @api position = 'bottom-right';
    @api agentId = '';
    @api headerText = 'Agentforce';
    @api murfApiKey = '';
    @api consumerKey = '';
    @api consumerSecret = '';
    @api searchMode = false;
    @api searchModeWelcomeText = 'Hey I am Hope, I am an AI agent, how can I help?';
    @api themeColor = '#1d70b8';
    @api gradientStartColor = '';
    @api gradientEndColor = '';

    @track messages = [];
    @track messageText = '';
    @track isExpanded = false;
    @track isDarkMode = false;
    @track isVoiceMode = false;
    @track isTyping = false;
    @track showChat = true;
    @track isInitializing = true;
    @track showChatBubble = true;
    @track showChatWindow = false;
    @track chatEnded = false;
    @track showEndChatModal = false;
    @track sessionId;
    @track showOptionsMenu = false;
    @track isAgentTyping = false;
    @track welcomeMessageAdded = false;
    @track isTypewriterActive = false;
    @track isListening = false;
    @track isSpeaking = false;
    @track isMicrophoneMuted = false;
    @track voiceStatusText = 'Listening to you...';
    @track isSearchMode = false;
    @track isFirstUserMessage = true;
    @track isActivelySpeaking = false;
    @track isVoiceModeTransitioning = false;
    @track attachedFile = null;
    @track showModalOverlay = false;
    @track isSearchBarMode = false;
    @track showEmergencyTriage = false;
    @track isEmergencyConfirmed = false;
    @track activateVoiceAfterTriage = false;
    @track showStandardSearch = true;
    @track showAgentforceSearch = false;
    
    pendingSearchMessage = '';
    sessionId = null;
    isInitialized = false;
    isSessionEnding = false;
    isDragging = false;
    startX = 0;
    startY = 0;
    lastX = 0;
    lastY = 0;
    isFirstThinkingMessage = true;
    voicePauseTimer = null;
    lastTranscript = '';
    activeSpeakingTimer = null;
    @track wasMinimized = false;

    connectedCallback() {
        this.isSearchBarMode = this.searchMode;
        this.isSearchMode = this.searchMode;
        
        if (this.isSearchBarMode) {
            this.isDarkMode = false;
            this.showChatBubble = false;
            this.showChatWindow = false;
            this.showModalOverlay = false;
            this.showStandardSearch = true;
            this.showAgentforceSearch = false;
        } else {
            try {
                const savedTheme = localStorage.getItem('messengerChatDarkMode');
                this.isDarkMode = savedTheme !== null ? savedTheme === 'true' : this.defaultDarkMode;
            } catch (e) {
                console.error('Error accessing localStorage', e);
                this.isDarkMode = this.defaultDarkMode;
            }
            
            this.showChatBubble = true;
            this.showChatWindow = false;
            this.chatEnded = false;
        }
        
        this.sessionId = 'session_' + this.generateUUID();

        window.addEventListener('mousemove', this.handleMouseMove.bind(this));
        window.addEventListener('mouseup', this.handleMouseUp.bind(this));
        window.addEventListener('touchmove', this.handleTouchMove.bind(this), { passive: false });
        window.addEventListener('touchend', this.handleTouchEnd.bind(this));

        if (this.isEmbedded) {
            this.position = 'bottom-right';
            this.headerText = 'Agentforce';
            this.allowVoiceMode = true;
        }
        
        if (this.isSearchBarMode) {
            this.initializeAgentforce(true);
        }
    }

    disconnectedCallback() {
        window.removeEventListener('mousemove', this.handleMouseMove.bind(this));
        window.removeEventListener('mouseup', this.handleMouseUp.bind(this));
        window.removeEventListener('touchmove', this.handleTouchMove.bind(this), { passive: false });
        window.removeEventListener('touchend', this.handleTouchEnd.bind(this));

        if (this.audioContext) {
            this.audioContext.close();
        }
    }

    handleStandardSearchClick() {
        this.showStandardSearch = true;
        this.showAgentforceSearch = false;
    }

    handleAgentforceClick() {
        this.showStandardSearch = false;
        this.showAgentforceSearch = true;
    }

    handleStandardSearchKeyPress(event) {
        if (event.key === 'Enter') {
            event.preventDefault();
            // Implement standard search functionality here
            console.log('Standard search triggered');
        }
    }

    handleTagClick(event) {
        const tag = event.target.dataset.tag;
        if (tag) {
            if (this.showStandardSearch) {
                const searchInput = this.template.querySelector('.search-bar-input');
                if (searchInput) {
                    searchInput.value = tag;
                }
            } else if (this.showAgentforceSearch) {
                const searchInput = this.template.querySelector('.search-bar-input');
                if (searchInput) {
                    searchInput.value = tag;
                }
            }
        }
    }

    get standardSearchButtonClass() {
        return this.showStandardSearch ? 'segmented-control__option--active' : '';
    }

    get agentforceButtonClass() {
        return this.showAgentforceSearch ? 'segmented-control__option--active' : '';
    }

    @api
    openInVoiceMode() {
        console.log('openInVoiceMode() called - Opening chat in voice mode');
        
        if (this.isSearchBarMode) {
            this.showModalOverlay = true;
            this.showEmergencyTriage = true;
            this.isEmergencyConfirmed = false;
            
            if (!this.isInitialized) {
                this.initializeAgentforce(true);
            }
            
            this.activateVoiceAfterTriage = true;
            
            setTimeout(() => {
                this.scrollToBottom();
            }, 100);
        } else {
            this.showChatBubble = false;
            this.showChatWindow = true;
            this.showEmergencyTriage = true;
            this.isEmergencyConfirmed = false;
            this.activateVoiceAfterTriage = true;
            
            if (!this.isInitialized) {
                this.initializeAgentforce();
            }
            
            this.scrollToBottom();
        }
    }

    initializeAgentforce(isSilentInit = false) {
        if (this.isInitialized) {
            console.log('Skipping initialization – already initialized');
            return;
        }
        
        if (!this.agentId) {
            console.error('Missing Agent ID: Please configure an Agent ID in the Experience Builder component properties');
            if (!isSilentInit) {
                this.isTyping = true;
                this.messages = [...this.messages, {
                    id: `msg_${Date.now()}`,
                    text: 'Error: Agent ID not configured. Please ask your administrator to configure an Agent ID in the component settings.',
                    sender: 'agent',
                    cssClass: 'message bot-message error-message',
                    timestamp: this.getTimestamp()
                }];
            }
            return;
        }
        
        if (!this.consumerKey || !this.consumerSecret) {
            console.error('Missing authentication credentials: Please configure Consumer Key and Consumer Secret in the Experience Builder component properties');
            if (!isSilentInit) {
                this.isTyping = true;
                this.messages = [...this.messages, {
                    id: `msg_${Date.now()}`,
                    text: 'Error: Authentication credentials not configured. Please ask your administrator to configure the Consumer Key and Consumer Secret in the component settings.',
                    sender: 'agent',
                    cssClass: 'message bot-message error-message',
                    timestamp: this.getTimestamp()
                }];
            }
            return;
        }
        
        if (!isSilentInit) {
            console.log('Initializing Agentforce session with agent ID:', this.agentId);
            this.isTyping = true;
            this.messages = [...this.messages, {
                id: `msg_${Date.now()}`,
                text: 'Welcome! Initializing Agentforce...',
                sender: 'agent',
                cssClass: 'message bot-message',
                timestamp: this.getTimestamp()
            }];
        }

        const initializationTimeout = setTimeout(() => {
            if (!isSilentInit) {
                console.log('Initialization is taking longer than expected...');
                this.updateInitializationMessage('Still working on connecting to Agentforce...');
            }
        }, 5000);

        let retryCount = 0;
        const maxRetries = 2;

        const performInitialization = () => {
            console.log('Configuration details:');
            console.log('- Agent ID:', this.agentId);
            console.log('- URL:', window.location.href);
            
            initializeAgentSession({ 
                agentId: this.agentId,
                consumerKey: this.consumerKey,
                consumerSecret: this.consumerSecret
            })
                .then(result => {
                    clearTimeout(initializationTimeout);
                    console.log('Session initialized successfully:', result);
                    this.isTyping = false;
                    if (!result) {
                        throw new Error('Session initialization failed – no session ID returned');
                    }
                    this.sessionId = result;
                    this.isInitialized = true;
                    
                    if (!isSilentInit) {
                        this.updateInitializationMessage('Connected to Agentforce successfully!');
                        
                        if (!this.welcomeMessageAdded) {
                            setTimeout(() => {
                                this.messages = this.messages.filter(m => 
                                    !m.text.includes('Connected to Agentforce') && 
                                    !m.text.includes('Initializing Agentforce')
                                );
                                this.getAgentResponse('Hello');
                                this.welcomeMessageAdded = true;
                            }, 1500);
                        }
                    } else {
                        this.welcomeMessageAdded = true;
                    }
                })
                .catch(error => {
                    clearTimeout(initializationTimeout);
                    console.error('Error initializing Agentforce session:', error);
                    
                    if (error.body) {
                        console.error('Error details:', {
                            message: error.body.message,
                            stackTrace: error.body.stackTrace,
                            error: error.body.error,
                            status: error.status,
                            statusText: error.statusText
                        });
                    }
                    
                    const errorMsg = this.getErrorMessage(error);
                    console.error('Formatted error message:', errorMsg);
                    
                    if (retryCount < maxRetries) {
                        retryCount++;
                        console.log(`Retrying initialization (attempt ${retryCount} of ${maxRetries})...`);
                        if (!isSilentInit) {
                            this.updateInitializationMessage(`Reconnecting to Agentforce (attempt ${retryCount} of ${maxRetries})...`);
                        }
                        setTimeout(performInitialization, 2000);
                    } else {
                        this.isTyping = false;
                        if (!isSilentInit) {
                            this.updateInitializationMessage("Couldn't connect to Agentforce. Please contact your administrator.");
                            
                            const userErrorMsg = 
                                `Error connecting to Agentforce (${error.status || 'unknown status'}): ${errorMsg}\n\n` +
                                `Additional troubleshooting:\n` +
                                `1. Verify Remote Site Setting for "api.salesforce.com" and "login.salesforce.com"\n` +
                                `2. Check Agent ID is valid: ${this.agentId}\n` +
                                `3. Verify Consumer Key and Consumer Secret are correct\n` +
                                `4. Verify Connected App has proper OAuth scopes`;
                            
                            this.messages = [...this.messages, {
                                id: `msg_${Date.now()}`,
                                text: userErrorMsg,
                                sender: 'agent',
                                cssClass: 'message bot-message error-message',
                                timestamp: this.getTimestamp()
                            }];
                        }
                        
                        this.isInitialized = false;
                        console.error('All initialization attempts failed:', errorMsg);
                    }
                });
        };
        performInitialization();
    }

    updateInitializationMessage(text) {
        const initMsgIndex = this.messages.findIndex(m =>
            m.text.includes('Initializing Agentforce') ||
            m.text.includes('connecting to Agentforce') ||
            m.text.includes('Reconnecting to Agentforce')
        );
        if (initMsgIndex !== -1) {
            const updatedMessages = [...this.messages];
            updatedMessages[initMsgIndex] = { ...updatedMessages[initMsgIndex], text };
            this.messages = updatedMessages;
            this.scrollToBottom();
        }
    }

    handleOverlayClick() {
        // intentionally does nothing — modal closes via X button only
    }

    handleModalContentClick(event) {
        event.stopPropagation();
    }

    closeModal() {
        this.showModalOverlay = false;
    }

    openModal() {
        this.showModalOverlay = true;
        this.showEmergencyTriage = true;
        this.isEmergencyConfirmed = false;

        if (!this.isInitialized) {
            this.initializeAgentforce(true);
        }
        setTimeout(() => {
            this.scrollToBottom();
            const textarea = this.template.querySelector('.modal-chat-window .message-textarea');
            if (textarea) {
                textarea.focus();
            }
        }, 100);
    }

    handleChatBubbleClick() {
        if (this.isSearchBarMode) {
            return;
        }
        
        console.log('Chat bubble clicked');
        this.showChatBubble = false;
        this.showChatWindow = true;
        
        this.showEmergencyTriage = true;
        this.isEmergencyConfirmed = false;
        
        if (this.wasMinimized) {
            console.log('Restoring minimized chat');
            this.wasMinimized = false;
        } else {
            console.log('Starting new chat session');
            this.messages = [];
            this.isFirstThinkingMessage = true;
            this.welcomeMessageAdded = false;
            
            if (!this.isInitialized || !this.sessionId) {
                this.sessionId = null;
                this.isInitialized = false;
                this.initializeAgentforce();
            } else {
                setTimeout(() => {
                    if (!this.welcomeMessageAdded) {
                        this.getAgentResponse('Hello');
                        this.welcomeMessageAdded = true;
                    }
                }, 300);
            }
        }
        
        this.scrollToBottom();
    }

    handleToggleExpand() {
        console.log('Toggling expanded state:', this.isExpanded, '->', !this.isExpanded);
        this.isExpanded = !this.isExpanded;
        
        if (this.isExpanded) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        
        this.showOptionsMenu = false;
        
        if (this.isExpanded) {
            this.scrollToBottom();
        }
    }

    handleToggleTheme() {
        this.toggleDarkMode();
        this.showOptionsMenu = false;
    }

    toggleDarkMode() {
        this.isDarkMode = !this.isDarkMode;
        console.log('Dark mode toggled to:', this.isDarkMode);
        
        try {
            localStorage.setItem('messengerChatDarkMode', this.isDarkMode);
        } catch (e) {
            console.error('Error saving theme preference', e);
        }
        this.showOptionsMenu = false;
    }

    toggleVoiceInput() {
        if (!this.allowVoiceMode) return;
        
        this.stopAudioPlayback();
        
        this.isVoiceMode = !this.isVoiceMode;
        
        if (this.isVoiceMode) {
            this.isListening = true;
            this.isSpeaking = false;
            this.isMicrophoneMuted = false;
            this.voiceStatusText = 'Listening to you...';
            
            this.startVoiceRecognition();
        } else {
            this.isListening = false;
            this.isSpeaking = false;
            this.isMicrophoneMuted = false;
            
            if (this.voicePauseTimer) {
                clearTimeout(this.voicePauseTimer);
                this.voicePauseTimer = null;
            }
            this.lastTranscript = '';
            
            this.stopVoiceRecognition();
        }
        this.showOptionsMenu = false;
    }

    toggleOptionsMenu() {
        this.showOptionsMenu = !this.showOptionsMenu;
    }

    handleMinimizeToBubble() {
        if (this.isSearchBarMode) {
            this.closeModal();
            return;
        }
        
        console.log('Minimizing to bubble');
        this.showChatWindow = false;
        this.showChatBubble = true;
        this.wasMinimized = true;
    }

    handleEmergencyYes() {
        this.isEmergencyConfirmed = true;
    }

    handleEmergencyNo() {
        this.showEmergencyTriage = false;
        this.isEmergencyConfirmed = false;
        
        if (this.activateVoiceAfterTriage) {
            this.activateVoiceAfterTriage = false;
            
            setTimeout(() => {
                if (this.allowVoiceMode && !this.isVoiceMode) {
                    console.log('Activating voice mode after triage');
                    this.toggleVoiceInput();
                }
            }, 300);
        }
        
        if (this.pendingSearchMessage) {
            const messageToSend = this.pendingSearchMessage;
            this.pendingSearchMessage = '';
            
            this.addUserMessage(messageToSend);
            this.getAgentResponse(messageToSend);
        }
    }

    handleMessageChange(event) {
        this.messageText = event.target.value;
        
        const textarea = event.target;
        if (textarea && !this.isSearchBarMode) {
            textarea.style.height = '40px';
            
            const hasNewLine = textarea.value.includes('\n');
            const exceedsHeight = textarea.scrollHeight > textarea.clientHeight;
            
            if (hasNewLine || exceedsHeight) {
                const newHeight = Math.min(120, textarea.scrollHeight);
                textarea.style.height = `${newHeight}px`;
                
                if (newHeight > 40) {
                    textarea.classList.add('expanded');
                }
            } else {
                textarea.classList.remove('expanded');
            }
        }
    }

    handleKeyPress(event) {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            this.sendMessage();
        }
    }

    sendMessage() {
        let text = '';
        let textareaElement = null;

        if (this.isSearchBarMode && !this.showModalOverlay) {
            const searchInput = this.template.querySelector('.search-bar-input');
            if (searchInput) {
                text = searchInput.value.trim();
                searchInput.value = '';
            }
            this.pendingSearchMessage = text;
            this.openModal();
            return;
        } else {
            textareaElement = this.template.querySelector('.message-textarea');
            if (textareaElement) {
                text = textareaElement.value.trim();
            }
        }

        if (text === '' && !this.attachedFile) return;

        const fileToUpload = this.attachedFile;
        const displayFile = fileToUpload ? { ...fileToUpload } : null;

        this.messageText = '';
        this.attachedFile = null;

        if (textareaElement) {
            textareaElement.value = '';
            textareaElement.style.height = '88px';
            textareaElement.classList.remove('expanded');
            setTimeout(() => { textareaElement.focus(); }, 100);
        }

        if (fileToUpload) {
            const base64Data = fileToUpload.dataUrl.split(',')[1];
            this.isAgentTyping = true;
            uploadFile({ base64Data, filename: fileToUpload.name, mimeType: fileToUpload.type })
                .then(contentDocumentId => {
                    this.isAgentTyping = false;
                    let messageContent = text
                        ? `${text}\n\n[Attached: ${fileToUpload.name}]\nCV_DOCUMENT_ID:${contentDocumentId}`
                        : `[Attached: ${fileToUpload.name}]\nCV_DOCUMENT_ID:${contentDocumentId}`;
                    this.addUserMessage(text || `[Attached: ${fileToUpload.name}]`, displayFile);
                    this.getAgentResponse(messageContent);
                })
                .catch(error => {
                    this.isAgentTyping = false;
                    console.error('File upload failed:', error);
                    this.showToast('Upload Failed', 'Could not upload the file. Please try again.', 'error');
                });
        } else {
            this.addUserMessage(text);
            this.getAgentResponse(text);
        }
    }

    addUserMessage(text, attachedFile = null) {
        if (!text.trim() && !attachedFile) return;
        
        const shouldActivateVoiceMode = this.isFirstUserMessage && this.defaultVoiceMode && 
                                     !this.isVoiceMode && (this.allowVoiceMode || this.isEmbedded);
        
        const messageObj = {
            id: `msg_${Date.now()}`,
            text: text || '',
            sender: 'user',
            cssClass: 'message user-message',
            timestamp: this.getTimestamp(),
            attachedFile: attachedFile
        };
        
        this.messages = [...this.messages, messageObj];
        setTimeout(() => { this.scrollToBottom(); }, 50);
        
        if (this.isFirstUserMessage) {
            this.isFirstUserMessage = false;
            
            if (shouldActivateVoiceMode) {
                this.activateVoiceModeWithTransition();
            }
        }
    }

    addBotMessage(text) {
        if (!text) return;
        
        let thinkingProcess = '';
        let displayText = text;
        
        const thinkRegex = /<think>([\s\S]*?)<\/think>/;
        const match = text.match(thinkRegex);
        
        if (match && match[1]) {
            thinkingProcess = match[1].trim();
            displayText = text.replace(thinkRegex, '').trim();
        }
        
        const messageId = `msg_${Date.now()}`;
        
        const hasHtmlTags = /<[^>]+>/.test(displayText);
        
        if (hasHtmlTags) {
            console.log('HTML detected - rendering formatted response');
            
            this.messages = [...this.messages, {
                id: messageId,
                text: displayText,
                sender: 'agent',
                cssClass: 'message bot-message',
                timestamp: this.getTimestamp(),
                rawHtml: true,
                thinkingProcess: thinkingProcess
            }];
            
            this.scrollToBottom();
            
        } else {
            console.log('Plain text detected - using typewriter effect');
            
            this.isTypewriterActive = true;
            
            this.messages = [...this.messages, {
                id: messageId,
                text: '',
                sender: 'agent',
                cssClass: 'message bot-message',
                timestamp: this.getTimestamp(),
                rawHtml: false
            }];
            
            this.scrollToBottom();
            
            const typingSpeed = 3; 
            let displayedText = '';
            let charIndex = 0;
            
            const typeNextChar = () => {
                if (charIndex < displayText.length) {
                    displayedText += displayText.charAt(charIndex);
                    charIndex++;
                    
                    const updatedMessages = [...this.messages];
                    const messageIndex = updatedMessages.findIndex(m => m.id === messageId);
                    if (messageIndex !== -1) {
                        updatedMessages[messageIndex].text = displayedText;
                        this.messages = updatedMessages;
                    }
                    
                    this.scrollToBottom();
                    setTimeout(typeNextChar, typingSpeed);
                } else {
                    if (thinkingProcess) {
                        const updatedMessages = [...this.messages];
                        const messageIndex = updatedMessages.findIndex(m => m.id === messageId);
                        if (messageIndex !== -1) {
                            updatedMessages[messageIndex].thinkingProcess = thinkingProcess;
                            this.messages = updatedMessages;
                        }
                    }
                    this.isTypewriterActive = false;
                }
            };
            
            setTimeout(typeNextChar, typingSpeed);
        }
    }

    addMessage(text, sender = 'agent', timestamp = this.getTimestamp()) {
        if (!text || text === 'undefined') {
            console.error('Attempted to add undefined or empty message');
            return;
        }
        const messageObj = {
            id: `msg_${this.messages.length + 1}`,
            sender,
            text,
            timestamp
        };
        this.messages = [...this.messages, messageObj];
        setTimeout(() => { this.scrollToBottom(); }, 50);
        return messageObj;
    }

    getTimestamp() {
        const now = new Date();
        const hours = now.getHours().toString().padStart(2, '0');
        const minutes = now.getMinutes().toString().padStart(2, '0');
        return `${hours}:${minutes}`;
    }

    getAgentResponse(message) {
        if (!message || this.isAgentTyping) return;
        this.isAgentTyping = true;
        
        if (!this.isVoiceMode) {
            const typingId = `typing_${Date.now()}`;
            
            const typingText = this.isFirstThinkingMessage ? "Agentforce incoming..." : "Agentforce is thinking...";
            
            if (this.isFirstThinkingMessage) {
                this.isFirstThinkingMessage = false;
            }
            
            const typingMsg = {
                id: typingId,
                text: typingText,
                sender: 'agent',
                cssClass: 'message bot-message typing shimmer-text',
                timestamp: this.getTimestamp(),
                isTypingMessage: true
            };
            console.log('Adding typing indicator:', typingMsg);
            this.messages = [...this.messages, typingMsg];
            this.scrollToBottom();
        }

        let retryCount = 0;
        const maxRetries = 1;

        const getResponse = () => {
            getAgentRecommendation({ 
                sessionId: this.sessionId, 
                message, 
                consumerKey: this.consumerKey, 
                consumerSecret: this.consumerSecret
            })
                .then(response => {
                    console.log('Agent response received, length:', response ? response.length : 0);
                    
                    if (!this.isVoiceMode) {
                        console.log('Removing typing indicator');
                        this.messages = this.messages.filter(m => 
                            !m.text.includes('Agentforce is thinking') && 
                            !m.text.includes('Agentforce incoming')
                        );
                    }
                    
                    this.isAgentTyping = false;
                    
                    if (response) {
                        if (this.isVoiceMode) {
                            let thinkingProcess = '';
                            let displayText = response;
                            
                            const thinkRegex = /<think>([\s\S]*?)<\/think>/;
                            const match = response.match(thinkRegex);
                            
                            if (match && match[1]) {
                                thinkingProcess = match[1].trim();
                                displayText = response.replace(thinkRegex, '').trim();
                            }
                            
                            const messageId = `msg_${Date.now()}`;
                            this.messages = [...this.messages, {
                                id: messageId,
                                text: displayText,
                                sender: 'agent',
                                cssClass: 'message bot-message',
                                timestamp: this.getTimestamp(),
                                rawHtml: true,
                                thinkingProcess: thinkingProcess
                            }];
                            
                            const cleanText = this.stripHtmlTags(displayText);
                            this.speakText(cleanText);
                        } else {
                            this.addBotMessage(response);
                        }
                    } else {
                        const errorMessage = "I'm sorry, I don't have a response for that.";
                        if (this.isVoiceMode) {
                            this.addMessage(errorMessage, 'agent');
                            this.speakText(errorMessage);
                        } else {
                            this.addBotMessage(errorMessage);
                        }
                    }
                })
                .catch(error => {
                    console.error('Error getting agent response:', error);
                    const errorMsg = this.getErrorMessage(error);
                    const isSessionError = errorMsg.toLowerCase().includes('session') || 
                        errorMsg.toLowerCase().includes('expired') || error.status === 404;
                    if (isSessionError && retryCount < maxRetries) {
                        retryCount++;
                        console.log(`Session error detected. Retrying initialization (retry ${retryCount} of ${maxRetries})`);
                        const typingId = `typing_${Date.now()}`;
                        const idx = this.messages.findIndex(m => m.id === typingId);
                        if (idx !== -1) {
                            const updated = [...this.messages];
                            updated[idx] = { ...updated[idx], text: 'Reconnecting to Agentforce...' };
                            this.messages = updated;
                            this.scrollToBottom();
                        }
                        this.sessionId = null;
                        this.isInitialized = false;
                        this.initializeAgentforce();
                        setTimeout(() => {
                            this.messages = this.messages.filter(m => m.id !== typingId);
                            if (this.isInitialized) {
                                this.getAgentResponse(message);
                            } else {
                                this.isAgentTyping = false;
                                this.addBotMessage("I'm sorry, I couldn't reconnect to the agent. Please try again later.");
                            }
                        }, 5000);
                    } else {
                        this.messages = this.messages.filter(m => m.text.includes('thinking') || m.text.includes('incoming'));
                        this.isAgentTyping = false;
                        this.addBotMessage("I'm sorry, I encountered an error while processing your request.");
                        this.messages = [...this.messages, {
                            id: `debug_${Date.now()}`,
                            text: 'Error: ' + errorMsg,
                            sender: 'system',
                            cssClass: 'message system-message',
                            timestamp: this.getTimestamp()
                        }];
                        this.scrollToBottom();
                    }
                });
        };
        getResponse();
    }

    startVoiceRecognition() {
        if (this.isMicrophoneMuted) {
            return;
        }
        
        try {
            if (this.recognition) {
                try {
                    this.recognition.stop();
                } catch (e) {
                    console.log('Ignoring error when stopping existing recognition');
                }
                this.recognition = null;
            }
            
            if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
                const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
                this.recognition = new SpeechRecognition();
                this.recognition.continuous = true;
                this.recognition.interimResults = true;
                this.recognition.lang = 'en-US';

                this.recognition.onstart = () => {
                    console.log('Voice recognition started');
                    this.isListening = true;
                    this.isActivelySpeaking = false;
                    this.voiceStatusText = 'Listening to you...';
                    this.startVisualizerAnimation();
                };
                
                this.recognition.onresult = (event) => {
                    const resultIndex = event.resultIndex;
                    const transcript = event.results[resultIndex][0].transcript;
                    
                    this.isActivelySpeaking = true;
                    
                    if (this.activeSpeakingTimer) {
                        clearTimeout(this.activeSpeakingTimer);
                    }
                    this.activeSpeakingTimer = setTimeout(() => {
                        this.isActivelySpeaking = false;
                    }, 1000);
                    
                    const volume = event.results[resultIndex][0].confidence || 0.5;
                    this.updateVisualizerVolume(volume);
                    
                    if (this.voicePauseTimer) {
                        clearTimeout(this.voicePauseTimer);
                        this.voicePauseTimer = null;
                    }
                    
                    this.lastTranscript = transcript;
                    
                    if (event.results[resultIndex].isFinal && transcript.trim().length > 0) {
                        console.log('Final voice transcript (waiting for pause):', transcript);
                        
                        this.isActivelySpeaking = false;
                        
                        this.voicePauseTimer = setTimeout(() => {
                            console.log('Voice pause detected, sending message:', this.lastTranscript);
                            
                            this.isListening = false;
                            this.isActivelySpeaking = false;
                            this.isMicrophoneMuted = true;
                            this.voiceStatusText = 'Agentforce is thinking...';
                            
                            this.addUserMessage(this.lastTranscript);
                            
                            try { this.recognition.stop(); } catch (e) { console.error(e); }
                            
                            this.getAgentResponse(this.lastTranscript);
                            
                            this.voicePauseTimer = null;
                            this.lastTranscript = '';
                        }, 2500);
                    }
                };
                
                this.recognition.onerror = (event) => {
                    console.error('Speech recognition error:', event.error);
                    if (event.error !== 'aborted' && event.error !== 'no-speech') {
                        this.showToast('Voice Error', 'Voice recognition error: ' + event.error, 'error');
                        this.isVoiceMode = false;
                        this.isListening = false;
                    } else {
                        console.log('Non-critical recognition error:', event.error);
                    }
                };
                
                this.recognition.onend = () => {
                    console.log('Voice recognition ended');
                    if (this.isVoiceMode && this.isListening && !this.isSpeaking) {
                        try { 
                            setTimeout(() => {
                                this.recognition.start();
                            }, 200);
                        } catch (e) { 
                            console.error('Failed to restart voice recognition', e); 
                        }
                    }
                };
                
                setTimeout(() => {
                    try {
                        this.recognition.start();
                    } catch (e) {
                        console.error('Error starting recognition after delay:', e);
                    }
                }, 100);
            } else {
                console.log('Speech recognition not supported');
                this.showToast('Not Supported', 'Voice mode is not supported in your browser.', 'warning');
                this.isVoiceMode = false;
                this.isListening = false;
            }
        } catch (error) {
            console.error('Error initializing voice recognition:', error);
            this.showToast('Voice Error', 'Voice recognition not available.', 'error');
            this.isVoiceMode = false;
            this.isListening = false;
        }
    }

    updateVisualizerVolume(volume) {
        const bars = this.template.querySelectorAll('.visualizer-bar');
        if (bars && bars.length) {
            const maxHeight = 45;
            
            bars.forEach((bar) => {
                const randomFactor = Math.random() * 0.4 + 0.8;
                const barHeight = Math.max(5, Math.floor(volume * maxHeight * randomFactor));
                bar.style.height = `${barHeight}px`;
            });
        }
    }

    animateAgentSpeaking() {
        const bars = this.template.querySelectorAll('.visualizer-bar');
        if (bars && bars.length) {
            bars.forEach(bar => {
                bar.style.backgroundColor = '#3182ce';
                bar.style.animation = 'voice-bar 1s ease-in-out infinite';
                bar.style.animationDelay = Math.random() * 0.5 + 's';
            });
            
            const speakingMsg = this.messages.find(m => m.text.includes('Agent is speaking'));
            if (!speakingMsg) {
                this.messages = [...this.messages, {
                    id: `agent_voice_${Date.now()}`,
                    text: 'Agent is speaking...',
                    sender: 'system',
                    cssClass: 'message system-message',
                    timestamp: this.getTimestamp()
                }];
                this.scrollToBottom();
            }
        }
    }

    startVisualizerAnimation() {
        const bars = this.template.querySelectorAll('.visualizer-bar');
        if (bars && bars.length) {
            bars.forEach(bar => {
                bar.style.backgroundColor = '#ffffff';
                bar.style.animation = 'voice-bar 1s ease-in-out infinite';
                bar.style.animationDelay = Math.random() * 0.5 + 's';
            });
        }
    }

    stopVisualizerAnimation() {
        const bars = this.template.querySelectorAll('.visualizer-bar');
        if (bars && bars.length) {
            bars.forEach(bar => {
                bar.style.animation = 'none';
                bar.style.height = '5px';
            });
        }
        
        this.messages = this.messages.filter(m => 
            !m.text.includes('Listening to your voice') && 
            !m.text.includes('Agent is speaking')
        );
    }

    speakText(text) {
        if (!text) return;

        this.isListening = false;
        this.stopVoiceRecognition();

        const thinkingText = this.isFirstThinkingMessage ? "Agent incoming..." : "Agent is thinking...";
        this.voiceStatusText = thinkingText;

        if (this.isFirstThinkingMessage) {
            this.isFirstThinkingMessage = false;
        }

        let processedText = text;
        const thinkRegex = /<think>([\s\S]*?)<\/think>/;
        if (thinkRegex.test(processedText)) {
            processedText = processedText.replace(thinkRegex, '').trim();
        }

        const cleanText = this.stripHtmlTags(processedText);
        this.speakWithBrowserTTS(cleanText);
    }

    stripHtmlTags(html) {
        if (!html) return '';
        
        try {
            const thinkRegex = /<think>([\s\S]*?)<\/think>/g;
            const textWithoutThinking = html.replace(thinkRegex, '');
            
            const tempDiv = document.createElement('div');
            
            tempDiv.innerHTML = textWithoutThinking;
            
            const scripts = tempDiv.querySelectorAll('script');
            scripts.forEach(script => script.remove());
            
            return tempDiv.textContent || tempDiv.innerText || '';
        } catch (error) {
            console.error('Error stripping HTML tags:', error);
            return html.replace(/<\/?[^>]+(>|$)/g, '');
        }
    }

    speakWithBrowserTTS(cleanText) {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            
            const utterance = new SpeechSynthesisUtterance(cleanText);
            utterance.lang = 'en-US';
            utterance.rate = 1.0;
            utterance.pitch = 1.0;
            utterance.volume = 1.0;
            
            const voices = window.speechSynthesis.getVoices();
            if (voices.length > 0) {
                const femaleVoice = voices.find(voice => 
                    voice.name.includes('female') || 
                    voice.name.includes('Samantha') || 
                    voice.name.includes('Google US English Female'));
                
                if (femaleVoice) {
                    utterance.voice = femaleVoice;
                }
            }
            
            utterance.onstart = () => {
                console.log('Browser TTS started');
                this.isSpeaking = true;
                this.voiceStatusText = 'Agent is responding...';
                this.animateSpeakingVisualizer();
            };
            
            utterance.onend = () => {
                console.log('Browser TTS ended');
                this.isSpeaking = false;
                
                if (!this.isMicrophoneMuted) {
                    this.isListening = true;
                    this.voiceStatusText = 'Listening to you...';
                    
                    if (this.isVoiceMode) {
                        this.startVoiceRecognition();
                    }
                } else {
                    this.voiceStatusText = 'Microphone muted';
                }
            };
            
            utterance.onerror = (event) => {
                console.error('Browser TTS error:', event);
                this.isSpeaking = false;
                
                if (!this.isMicrophoneMuted) {
                    this.isListening = true;
                    this.voiceStatusText = 'Listening to you...';
                    
                    if (this.isVoiceMode) {
                        this.startVoiceRecognition();
                    }
                } else {
                    this.voiceStatusText = 'Microphone muted';
                }
            };
            
            window.speechSynthesis.speak(utterance);
        } else {
            console.error('Browser TTS not supported');
            this.isSpeaking = false;
            this.isListening = true;
            this.voiceStatusText = 'Listening to you...';
            
            if (this.isVoiceMode) {
                this.startVoiceRecognition();
            }
        }
    }

    animateSpeakingVisualizer() {
        const bars = this.template.querySelectorAll('.visualizer-bar');
        if (bars && bars.length) {
            bars.forEach((bar, index) => {
                bar.style.backgroundColor = '#1d70b8';
                bar.style.animation = 'voice-bar 1s ease-in-out infinite';
                bar.style.animationDelay = `${index * 0.1}s`;
            });
        }
    }

    saveChatTranscript() {
        const messagesJson = JSON.stringify(this.messages);
        saveChatTranscript({ messages: messagesJson })
            .then(result => { console.log('Chat transcript saved:', result); })
            .catch(error => { console.error('Error saving chat transcript:', error); });
    }

    showToast(title, message, variant) {
        const evt = new ShowToastEvent({ title, message, variant });
        this.dispatchEvent(evt);
    }

    reduceError(error) {
        if (typeof error === 'string') return error;
        if (Array.isArray(error.body)) return error.body.map(e => e.message).join(', ');
        if (error.body && typeof error.body.message === 'string') return error.body.message;
        if (typeof error.message === 'string') return error.message;
        return 'Unknown error';
    }

    generateUUID() {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
            let r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    }

    getErrorMessage(error) {
        if (!error) {
            return 'Unknown error';
        }
        
        console.log('Raw error object:', JSON.stringify(error));
        
        if (typeof error === 'string') {
            return error;
        }
        
        if (error.body && error.body.message) {
            return error.body.message;
        }
        
        if (error.body && typeof error.body === 'string') {
            try {
                const parsed = JSON.parse(error.body);
                if (parsed.message) {
                    return parsed.message;
                }
            } catch (e) {
                return error.body;
            }
        }
        
        if (error.message) {
            return error.message;
        }
        
        if (error.status) {
            return `HTTP Error: ${error.status} ${error.statusText || ''}`;
        }
        
        return 'Unknown error occurred';
    }

    endChat() {
        if (this.isSessionEnding) {
            return;
        }

        console.log('Ending chat session:', this.sessionId);
        this.isSessionEnding = true;
        
        if (this.isVoiceMode) {
            this.toggleVoiceInput();
        }
        
        this.addMessage('Ending chat session.', 'agent');
        
        if (window.speechSynthesis) {
            window.speechSynthesis.cancel();
        }
        
        if (this.sessionId) {
            endAgentSession({ sessionId: this.sessionId })
                .then(() => {
                    console.log('Session ended successfully');
                })
                .catch(error => {
                    console.error('Error ending session:', this.reduceError(error));
                })
                .finally(() => {
                    this.isSessionEnding = false;
                    if (this.isSearchBarMode) {
                        this.resetChatStateForSearchMode();
                    } else {
                        this.showEndChatModal = false;
                        this.chatEnded = true;
                        this.showOptionsMenu = false;
                        this.showChatWindow = false;
                        this.showChatBubble = true;
                    }
                });
        } else {
            this.isSessionEnding = false;
            if (this.isSearchBarMode) {
                this.resetChatStateForSearchMode();
            } else {
                this.showEndChatModal = false;
                this.chatEnded = true;
                this.showOptionsMenu = false;
                this.showChatWindow = false;
                this.showChatBubble = true;
            }
        }
    }

    resetChatStateForSearchMode() {
        this.messages = [];
        this.showEndChatModal = false;
        this.chatEnded = false;
        this.isExpanded = false;
        this.isFirstUserMessage = true;
        this.welcomeMessageAdded = false;
        this.isInitialized = false;
        this.showModalOverlay = false;
        this.showOptionsMenu = false;
        this.showEmergencyTriage = false;
        
        if (this.isDarkMode) {
            this.isDarkMode = false;
        }

        this.sessionId = 'session_' + this.generateUUID();
        
        this.initializeAgentforce(true);
    }

    resetChatState() {
        this.showChatWindow = false;
        this.chatEnded = false;
        this.showChatBubble = true;
        this.sessionId = null;
        this.isInitialized = false;
        this.messages = [];
        this.isFirstThinkingMessage = true;
        this.showEmergencyTriage = false;
    }

    startNewChat() {
        console.log('Starting new chat');
        this.showChatWindow = false;
        this.chatEnded = false;
        this.showChatBubble = true;
        this.messages = [];
        this.sessionId = null;
        this.isInitialized = false;
        this.isFirstThinkingMessage = true;
        this.showEmergencyTriage = false;
    }

    scrollToBottom() {
        setTimeout(() => {
            const chatContainer = this.template.querySelector('.chat-messages');
            if (chatContainer) {
                chatContainer.scrollTop = chatContainer.scrollHeight;
            }
        }, 50);
    }

    get themeIcon() {
        return 'utility:light_bulb';
    }
    
    get expandIcon() {
        return this.isExpanded ? 'utility:contract' : 'utility:expand';
    }
    
    get voiceIcon() {
        return this.isVoiceMode ? 'utility:chat' : 'utility:unmuted';
    }
    
    get voiceMenuText() {
        return this.isVoiceMode ? 'Switch to Text Mode' : 'Switch to Voice Mode';
    }

    get muteIcon() {
        return this.isMicrophoneMuted ? 'utility:muted' : 'utility:unmuted';
    }

    get muteButtonText() {
        return this.isMicrophoneMuted ? 'Unmute' : 'Mute';
    }

    get showMuteButton() {
        return !this.isSpeaking && !this.voiceStatusText.includes('thinking');
    }
    
    get themeMenuText() {
        return this.isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode';
    }
    
    get expandMenuText() {
        return this.isExpanded ? 'Minimize Chat' : 'Expand Chat';
    }
    
    get timestamp() {
        return Date.now();
    }
    
    get chatWindowClasses() {
        let classes = 'chat-window';
        
        if (this.isDarkMode) {
            classes += ' dark-mode';
        }
        
        if (this.isExpanded) {
            classes += ' expanded';
        }
        
        if (this.position && !this.isSearchMode) {
            classes += ` position-${this.position}`;
        }
        
        return classes;
    }
    
    get chatEndedClasses() {
        let classes = 'chat-ended';
        classes += ` position-${this.position}`;
        if (this.isDarkMode) {
            classes += ' dark-mode';
        }
        return classes;
    }
    
    get isInputDisabled() {
        if (this.isSearchBarMode && this.showModalOverlay && this.isInitialized) {
            return this.isTyping || this.isVoiceMode || this.isTypewriterActive || this.isAgentTyping;
        }
        
        if (this.isSearchBarMode && !this.isInitialized) {
            return true;
        }
        
        return this.isTyping || this.isVoiceMode || this.isTypewriterActive || this.isAgentTyping;
    }
    
    get isSendDisabled() {
        return !this.messageText.trim() || this.isTyping;
    }
    
    get formattedMessages() {
        return this.messages.map(message => {
            const isAgentMessage = message.sender === 'agent';
            const isTypingMessage = message.text === 'Agent Bobbi is thinking...' || 
                                 (message.cssClass && message.cssClass.includes('typing')) ||
                                 message.text.includes('thinking');
            
            if (isAgentMessage && !isTypingMessage && message.text) {
                const thinkRegex = /<think>([\s\S]*?)<\/think>/;
                const match = message.text.match(thinkRegex);
                
                if (match && match[1]) {
                    const idx = this.messages.findIndex(m => m.id === message.id);
                    if (idx !== -1 && !this.messages[idx].thinkingProcess) {
                        const thinkingProcess = match[1].trim();
                        console.log(`Extracted thinking process for message ${message.id}`);
                        
                        const displayText = message.text.replace(thinkRegex, '').trim();
                        
                        this.messages[idx].thinkingProcess = thinkingProcess;
                        
                        if (this.messages[idx].rawHtml) {
                            this.messages[idx].text = displayText;
                        } else {
                            this.messages[idx].text = displayText;
                        }
                    }
                }
            }
            
            if (message.thinkingProcess) {
                console.log(`Message ${message.id} has thinking process: ${message.thinkingProcess.substring(0, 50)}...`);
            }
            
            return {
                ...message,
                isAgentMessage,
                isTypingMessage,
                hasThinkingProcess: !!message.thinkingProcess,
                rawHtml: !!message.rawHtml,
                cssClass: message.cssClass || (message.sender === 'user' ? 'message user-message' : 'message bot-message')
            };
        });
    }
    
    handleHeaderMouseDown(event) {
        if (this.isExpanded) return;
        
        this.isDragging = true;
        const chatWindow = this.template.querySelector('.chat-window');
        
        const rect = chatWindow.getBoundingClientRect();
        
        this.startX = event.clientX || (event.touches && event.touches[0].clientX);
        this.startY = event.clientY || (event.touches && event.touches[0].clientY);
        
        this.lastX = rect.left;
        this.lastY = rect.top;
        
        event.preventDefault();
    }
    
    handleMouseMove(event) {
        if (!this.isDragging) return;
        
        const chatWindow = this.template.querySelector('.chat-window');
        if (!chatWindow) return;
        
        const deltaX = (event.clientX - this.startX);
        const deltaY = (event.clientY - this.startY);
        
        let newX = this.lastX + deltaX;
        let newY = this.lastY + deltaY;
        
        chatWindow.style.transform = `translate3d(${newX - this.lastX}px, ${newY - this.lastY}px, 0)`;
        
        event.preventDefault();
    }
    
    handleTouchMove(event) {
        if (!this.isDragging) return;
        
        const touch = event.touches[0];
        if (!touch) return;
        
        const mouseEvent = {
            clientX: touch.clientX,
            clientY: touch.clientY,
            preventDefault: () => event.preventDefault()
        };
        
        this.handleMouseMove(mouseEvent);
        event.preventDefault();
    }
    
    handleMouseUp() {
        if (!this.isDragging) return;
        
        this.isDragging = false;
        const chatWindow = this.template.querySelector('.chat-window');
        if (!chatWindow) return;
        
        const transform = chatWindow.style.transform;
        const match = transform.match(/translate3d\((-?\d+(?:\.\d+)?)px, (-?\d+(?:\.\d+)?)px/);
        
        if (match) {
            const deltaX = parseFloat(match[1]);
            const deltaY = parseFloat(match[2]);
            
            chatWindow.style.left = `${this.lastX + deltaX}px`;
            chatWindow.style.top = `${this.lastY + deltaY}px`;
            chatWindow.style.right = 'auto';
            chatWindow.style.bottom = 'auto';
            
            chatWindow.style.transform = 'none';
            
            this.lastX = this.lastX + deltaX;
            this.lastY = this.lastY + deltaY;
        }
    }
    
    handleTouchEnd() {
        this.handleMouseUp();
    }

    handleToggleVoiceMode() {
        this.toggleVoiceInput();
        this.showOptionsMenu = false;
    }

    activateVoiceModeWithTransition() {
        this.stopAudioPlayback();
        this.showOptionsMenu = false;
        this.isVoiceModeTransitioning = true;
        this.isVoiceMode = true;
        this.isListening = false;
        this.isSpeaking = false;
        this.isMicrophoneMuted = true;
        this.voiceStatusText = 'Agent is thinking...';
        
        setTimeout(() => {
            this.isVoiceModeTransitioning = false;
        }, 500);
    }

    handleToggleMicrophone() {
        this.isMicrophoneMuted = !this.isMicrophoneMuted;
        
        if (this.isMicrophoneMuted) {
            this.stopVoiceRecognition();
            this.isListening = false;
            this.isActivelySpeaking = false;
            this.voiceStatusText = 'Microphone muted';
        } else {
            if (!this.isSpeaking) {
                this.isListening = true;
                this.isActivelySpeaking = false;
                this.voiceStatusText = 'Listening to you...';
                this.startVoiceRecognition();
            }
        }
    }

    showEndChatConfirmation() {
        this.stopAudioPlayback();
        
        this.showEndChatModal = true;
        this.showOptionsMenu = false;
    }
    
    cancelEndChat() {
        this.showEndChatModal = false;
    }

    stopVoiceRecognition() {
        if (this.voicePauseTimer) {
            clearTimeout(this.voicePauseTimer);
            this.voicePauseTimer = null;
        }
        
        if (this.activeSpeakingTimer) {
            clearTimeout(this.activeSpeakingTimer);
            this.activeSpeakingTimer = null;
        }
        
        this.lastTranscript = '';
        this.isActivelySpeaking = false;
        
        if (this.recognition) {
            try { 
                this.recognition.stop(); 
            } catch (e) { 
                console.error('Error stopping voice recognition:', e); 
            }
        }
        this.stopVisualizerAnimation();
    }

    toggleThinkingProcess(event) {
        try {
            const messageId = event.currentTarget.dataset.id;
            console.log('Toggling thinking process for message ID:', messageId);
            
            const iconElement = event.currentTarget.querySelector('.thinking-toggle-icon');
            if (iconElement) {
                iconElement.classList.toggle('expanded');
            }
            
            const contentElement = this.template.querySelector(`.thinking-process-content[data-id="${messageId}"]`);
            if (contentElement) {
                contentElement.classList.toggle('expanded');
                console.log('Toggled thinking process visibility');
            } else {
                console.warn('Thinking process content element not found for ID:', messageId);
            }
        } catch (error) {
            console.error('Error toggling thinking process:', error);
        }
    }

    get voiceStatusClass() {
        if (this.voiceStatusText.includes('thinking')) {
            return 'voice-status-text shimmer-text';
        }
        return 'voice-status-text';
    }

    get voicePulseCircleClass() {
        let baseClass = 'voice-pulse-circle';
        
        if (this.isSpeaking) {
            return baseClass + ' speaking';
        } else if (this.isListening) {
            if (this.isActivelySpeaking) {
                return baseClass + ' listening active';
            }
            return baseClass + ' listening';
        } else if (this.voiceStatusText.includes('thinking')) {
            return baseClass + ' thinking';
        }
        
        return baseClass;
    }

    get voiceModeOverlayClass() {
        let baseClass = 'voice-mode-overlay';
        if (this.isVoiceModeTransitioning) {
            return baseClass + ' transitioning';
        }
        return baseClass;
    }

    get showVoiceModeOption() {
        return this.allowVoiceMode || this.isEmbedded;
    }

    simulateTyping(text) {
        if (this.isTyping || !text) return;
        
        this.isTyping = true;
        
        setTimeout(() => {
            this.isTyping = false;
            this.addBotMessage(text);
        }, 1000);
    }

    addMessageToConversation(text, sender = 'agent', id = null) {
        const messageId = id || `msg_${Date.now()}`;
        
        const messageObj = {
            id: messageId,
            text: text || '',
            sender: sender,
            cssClass: sender === 'user' ? 'message user-message' : 
                     sender === 'agent' ? 'message bot-message' : 
                     'message system-message',
            timestamp: this.getTimestamp()
        };
        
        this.messages = [...this.messages, messageObj];
        
        setTimeout(() => { this.scrollToBottom(); }, 50);
        
        return messageObj;
    }

    get isEmbedded() {
        const url = window.location.href;
        return url.includes('/s/') || url.includes('/community/');
    }

    makeLinksClickable(element) {
        try {
            const urlRegex = /(https?:\/\/[^\s<]+)/g;
            const childNodes = [...element.childNodes];
            
            childNodes.forEach(node => {
                if (node.nodeType === 3) {
                    const text = node.textContent;
                    if (urlRegex.test(text)) {
                        const fragment = document.createDocumentFragment();
                        let lastIndex = 0;
                        let match;
                        
                        urlRegex.lastIndex = 0;
                        
                        while ((match = urlRegex.exec(text)) !== null) {
                            if (match.index > lastIndex) {
                                fragment.appendChild(document.createTextNode(text.substring(lastIndex, match.index)));
                            }
                            
                            const link = document.createElement('a');
                            link.href = match[0];
                            link.textContent = match[0];
                            link.target = '_blank';
                            link.rel = 'noopener noreferrer';
                            link.style.color = '#1d70b8';
                            link.style.textDecoration = 'underline';
                            fragment.appendChild(link);
                            
                            lastIndex = match.index + match[0].length;
                        }
                        
                        if (lastIndex < text.length) {
                            fragment.appendChild(document.createTextNode(text.substring(lastIndex)));
                        }
                        
                        node.parentNode.replaceChild(fragment, node);
                    }
                } else if (node.nodeType === 1) {
                    this.makeLinksClickable(node);
                }
            });
        } catch (e) {
            console.error('Error making links clickable:', e);
        }
    }

    renderedCallback() {
        if (this.template.host) {
            this.template.host.style.setProperty('--messengerChatThemeColor', this.resolvedThemeColor);
        }
        
        this.renderAgentMessages();
        
        this.setupVoiceVisualizerIfNeeded();
        
        if (this.shouldScrollToBottom) {
            this.scrollToBottom();
            this.shouldScrollToBottom = false;
        }
    }

    renderAgentMessages() {
        this.formattedMessages.forEach(message => {
            if (message.isAgentMessage && !message.isTypingMessage) {
                if (message.rawHtml) {
                    const container = this.template.querySelector(`.message[data-id="${message.id}"] div.lwc-manual-render`);
                    if (container) {
                        container.innerHTML = message.text || '';
                        
                        this.enhanceHtmlContent(container);
                        
                        const textElements = container.querySelectorAll('p, div, span, h1, h2, h3, h4, h5, h6, li');
                        textElements.forEach(el => {
                            if (this.isDarkMode) {
                                el.style.color = '#f0f0f0';
                            } else {
                                el.style.color = 'black';
                            }
                        });
                        
                        console.log(`Rendered HTML for message: ${message.id}`);
                    } else {
                        console.warn(`HTML container not found for message: ${message.id}`);
                    }
                } else {
                    const messageContainer = this.template.querySelector(`.message[data-id="${message.id}"] .message-content p`);
                    if (messageContainer) {
                        if (this.isDarkMode) {
                            messageContainer.style.color = '#f0f0f0';
                        } else {
                            messageContainer.style.color = 'black';
                        }
                    }
                }
            }
        });
    }

    enhanceHtmlContent(container) {
        const links = container.querySelectorAll('a');
        links.forEach(link => {
            link.setAttribute('target', '_blank');
            link.setAttribute('rel', 'noopener noreferrer');
        });
        
        const lists = container.querySelectorAll('ul, ol');
        lists.forEach(list => {
            list.style.paddingLeft = '20px';
            if (list.tagName === 'UL') {
                list.style.listStyleType = 'disc';
            } else {
                list.style.listStyleType = 'decimal';
            }
        });
        
        const headings = container.querySelectorAll('h1, h2, h3, h4, h5, h6');
        headings.forEach(heading => {
            heading.style.fontWeight = 'bold';
            heading.style.margin = '10px 0';
        });
    }

    sanitizeAndRenderHTML(htmlContent) {
        const parser = new DOMParser();
        const doc = parser.parseFromString(htmlContent, 'text/html');
        
        return doc.body.innerHTML;
    }

    stopAudioPlayback() {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
        }
        
        try {
            const audioElements = document.querySelectorAll('audio');
            audioElements.forEach(audio => {
                try {
                    audio.pause();
                    audio.currentTime = 0;
                    
                    audio.removeAttribute('src');
                    audio.srcObject = null;
                    audio.load();
                } catch (e) {
                    console.error('Error force-stopping audio:', e);
                }
            });
            
            if (this.currentAudio) {
                try {
                    this.currentAudio.pause();
                    this.currentAudio = null;
                } catch (e) {
                    console.error('Error clearing audio reference:', e);
                }
            }
        } catch (err) {
            console.error('Error stopping audio:', err);
        }
        
        if (this.isSpeaking) {
            this.isSpeaking = false;
            this.isListening = true;
            if (this.isVoiceMode) {
                this.voiceStatusText = 'Listening to you...';
            }
        }
    }

    handleContinueSpeaking() {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
        }
        
        try {
            const audioElements = document.querySelectorAll('audio');
            audioElements.forEach(audio => {
                try {
                    audio.pause();
                    audio.currentTime = 0;
                    
                    audio.removeAttribute('src');
                    audio.srcObject = null;
                    audio.load();
                    
                    if (audio.parentNode) {
                        audio.parentNode.removeChild(audio);
                    }
                } catch (e) {
                    console.error('Error force-stopping audio:', e);
                }
            });
            
            const audioTags = document.getElementsByTagName('audio');
            for (let i = 0; i < audioTags.length; i++) {
                try {
                    audioTags[i].pause();
                    audioTags[i].remove();
                } catch (err) {
                    console.error('Error removing audio tag:', err);
                }
            }
        } catch (err) {
            console.error('Error stopping audio:', err);
        }
        
        this.isSpeaking = false;
        
        if (!this.isMicrophoneMuted) {
            this.isListening = true;
            this.voiceStatusText = 'Listening to you...';
        } else {
            this.voiceStatusText = 'Microphone muted';
        }
        
        if (this.currentAudio) {
            try {
                this.currentAudio.pause();
                this.currentAudio = null;
            } catch (e) {
                console.error('Error clearing audio reference:', e);
            }
        }
        
        if (!this.isMicrophoneMuted) {
            setTimeout(() => {
                if (this.recognition) {
                    try {
                        this.recognition.abort();
                    } catch (e) {
                        console.error('Error aborting recognition:', e);
                    }
                }
                
                if (this.isVoiceMode) {
                    setTimeout(() => this.startVoiceRecognition(), 200);
                }
            }, 100);
        }
    }

    get showExpandOption() {
        return true;
    }

    get chatWindowStyle() {
        return '';
    }

    get showMinimizeOption() {
        if (this.isSearchBarMode) {
            return true;
        }
        
        return true;
    }

    get minimizeMenuText() {
        return 'Close Chat Window';
    }

    get resolvedThemeColor() {
        const legacy = ['#0076d3', '#0070d2', ''];
        return (!this.themeColor || legacy.includes(this.themeColor.toLowerCase())) ? '#1d70b8' : this.themeColor;
    }

    get headerStyle() {
        return `background-color: ${this.resolvedThemeColor} !important;`;
    }

    get userMessageStyle() {
        return `background-color: ${this.resolvedThemeColor} !important;`;
    }

    get chatBubbleStyle() {
        return `background-color: ${this.resolvedThemeColor} !important;`;
    }

    setupVoiceVisualizerIfNeeded() {
    }

    renderHtmlContent() {
        const htmlElements = this.template.querySelectorAll('.lwc-manual-render');
        if (htmlElements && htmlElements.length > 0) {
            htmlElements.forEach(element => {
                const messageId = element.dataset.id;
                const message = this.messages.find(m => m.id === messageId);
                if (message && message.rawHtml && !element.hasChildNodes()) {
                    element.innerHTML = message.rawHtml;
                }
            });
        }
        
        if (this.shouldScrollToBottom) {
            this.scrollToBottom();
            this.shouldScrollToBottom = false;
        }
    }

    handleAttachFile() {
        const fileInput = this.template.querySelector('.file-input-hidden');
        if (fileInput) {
            fileInput.click();
        }
    }

    handleFileSelect(event) {
        const file = event.target.files[0];
        if (file) {
            const maxSize = 10 * 1024 * 1024;
            if (file.size > maxSize) {
                this.showToast('File Too Large', 'Please select a file smaller than 10MB.', 'error');
                return;
            }

            const allowedTypes = [
                'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp',
                'application/pdf', 'text/plain',
                'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
            ];
            
            if (!allowedTypes.includes(file.type)) {
                this.showToast('Unsupported File Type', 'Please select an image, PDF, or document file.', 'error');
                return;
            }

            const reader = new FileReader();
            reader.onload = (e) => {
                this.attachedFile = {
                    name: file.name,
                    size: file.size,
                    type: file.type,
                    sizeFormatted: this.formatFileSize(file.size),
                    isImage: file.type.startsWith('image/'),
                    dataUrl: e.target.result,
                    file: file
                };
            };
            
            reader.readAsDataURL(file);
        }
        
        event.target.value = '';
    }

    handleRemoveFile() {
        this.attachedFile = null;
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    get searchInputPlaceholder() {
        if (this.isSearchBarMode && !this.isInitialized) {
            return "Initialising Agent Hope...";
        }
        if (this.isSearchBarMode) {
            return this.searchModeWelcomeText;
        }
        return "Send a Message to Hope";
    }
}