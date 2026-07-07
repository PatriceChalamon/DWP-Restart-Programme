import { LightningElement, track, api } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import saveChatTranscript     from '@salesforce/apex/MessengerChatController.saveChatTranscript';
import initializeAgentSession from '@salesforce/apex/MessengerChatController.initializeAgentSession';
import getAgentRecommendation from '@salesforce/apex/MessengerChatController.getAgentRecommendation';
import endAgentSession        from '@salesforce/apex/MessengerChatController.endAgentSession';

export default class MessengerChatPortal extends LightningElement {

    // ─── Public API props ─────────────────────────────────────────────────────
    @api agentName          = 'Agent Hope';
    @api agentId            = '';
    @api consumerKey        = '';
    @api consumerSecret     = '';
    @api welcomeMessage     = 'Hello! How can I assist you today?';
    @api themeColor         = '#1d70b8';
    @api gradientStartColor = '';
    @api gradientEndColor   = '';
    @api allowVoiceMode     = false;
    @api defaultDarkMode    = false;
    @api murfApiKey         = '';
    @api avatarStaticSrc    = '';
    @api avatarIdleSrc      = '';
    @api avatarSpeakingSrc  = 'https://res.cloudinary.com/u87x1vib/video/upload/v1783002950/Project_Name_lsgkaw.mp4';

    // ─── Tracked state ────────────────────────────────────────────────────────
    @track messages               = [];
    @track messageText            = '';
    @track isDarkMode             = false;
    @track isVoiceMode            = false;        // false = chat, true = voice
    @track isTyping               = false;
    @track isAgentTyping          = false;
    @track isTypewriterActive     = false;
    @track isListening            = false;
    @track isSpeaking             = false;
    @track isMicrophoneMuted      = false;
    @track isActivelySpeaking     = false;
    @track isVoiceModeTransitioning = false;
    @track voiceStatusText        = 'Listening to you...';
    @track showOptionsMenu        = false;
    @track showEndChatModal       = false;
    @track showEmergencyTriage    = true;
    @track attachedFile           = null;
    @track welcomeMessageAdded    = false;
    @track isFirstUserMessage     = true;

    // ─── Private fields ───────────────────────────────────────────────────────
    sessionId              = null;
    isInitialized          = false;
    isSessionEnding        = false;
    isFirstThinkingMessage = true;
    voicePauseTimer        = null;
    lastTranscript         = '';
    activeSpeakingTimer    = null;
    recognition            = null;
    currentAudio           = null;

    // ─── Lifecycle ────────────────────────────────────────────────────────────

    connectedCallback() {
        try {
            const saved = localStorage.getItem('messengerChatPortalDarkMode');
            this.isDarkMode = saved !== null ? saved === 'true' : this.defaultDarkMode;
        } catch (e) {
            this.isDarkMode = this.defaultDarkMode;
        }
        this.sessionId = 'session_' + this.generateUUID();
        // Warm the session silently while the user reads the triage screen
        this.initializeAgentforce(true);
        // Pre-load TTS voices so they are ready before first utterance
        if ('speechSynthesis' in window) {
            window.speechSynthesis.getVoices();
        }
    }

    disconnectedCallback() {
        this.stopAudioPlayback();
        this.stopVoiceRecognition();
        if (this.audioContext) this.audioContext.close();
    }

    // ─── Triage / mode selection ──────────────────────────────────────────────

    handleTriageChat() {
        this.isVoiceMode = false;
        this._openPortal();
    }

    handleTriageVoice() {
        this.isVoiceMode = true;
        this._openPortal();
        // Slight delay so the DOM has rendered before we touch the mic
        setTimeout(() => { this._startVoiceSession(); }, 300);
    }

    _openPortal() {
        this.showEmergencyTriage = false;
        if (!this.welcomeMessageAdded) {
            this.getAgentResponse('I want to run a job simulation');
            this.welcomeMessageAdded = true;
        }
        setTimeout(() => { this.scrollToBottom(); }, 100);
    }

    _startVoiceSession() {
        this.isListening       = true;
        this.isSpeaking        = false;
        this.isMicrophoneMuted = false;
        this.voiceStatusText   = 'Listening to you...';
        this.startVoiceRecognition();
    }

    // Switch mode from the options menu (⋯)
    handleSwitchMode() {
        this.showOptionsMenu = false;
        if (this.isVoiceMode) {
            // Voice → Chat
            this.stopAudioPlayback();
            this.stopVoiceRecognition();
            this.isVoiceMode       = false;
            this.isListening       = false;
            this.isSpeaking        = false;
            this.isMicrophoneMuted = false;
        } else {
            // Chat → Voice
            this.isVoiceMode = true;
            setTimeout(() => { this._startVoiceSession(); }, 200);
        }
    }

    // ─── Session initialisation ───────────────────────────────────────────────

    initializeAgentforce(isSilentInit = false) {
        if (this.isInitialized) return;

        if (!this.agentId || !this.consumerKey || !this.consumerSecret) {
            if (!isSilentInit) {
                this.addBotMessage('Error: Agent ID and authentication credentials are required.');
            }
            return;
        }

        const initTimeout = setTimeout(() => {
            if (!isSilentInit) this.updateInitializationMessage('Still connecting to Agentforce...');
        }, 5000);

        let retryCount = 0;
        const maxRetries = 2;

        const attempt = () => {
            initializeAgentSession({
                agentId:        this.agentId,
                consumerKey:    this.consumerKey,
                consumerSecret: this.consumerSecret
            })
                .then(result => {
                    clearTimeout(initTimeout);
                    if (!result) throw new Error('No session ID returned');
                    this.sessionId     = result;
                    this.isInitialized = true;
                    this.isTyping      = false;
                })
                .catch(error => {
                    clearTimeout(initTimeout);
                    if (retryCount < maxRetries) {
                        retryCount++;
                        setTimeout(attempt, 2000);
                    } else {
                        this.isTyping      = false;
                        this.isInitialized = false;
                        if (!isSilentInit) {
                            this.addBotMessage("Couldn't connect to Agentforce. Please contact your administrator.");
                        }
                        console.error('All initialisation attempts failed:', this.getErrorMessage(error));
                    }
                });
        };

        attempt();
    }

    updateInitializationMessage(text) {
        const idx = this.messages.findIndex(m =>
            m.text.includes('Initializing Agentforce') ||
            m.text.includes('connecting to Agentforce') ||
            m.text.includes('Reconnecting')
        );
        if (idx !== -1) {
            const updated = [...this.messages];
            updated[idx] = { ...updated[idx], text };
            this.messages = updated;
            this.scrollToBottom();
        }
    }

    // ─── Messaging ────────────────────────────────────────────────────────────

    handleKeyPress(event) {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            this.sendMessage();
        }
    }

    handleMessageChange(event) {
        this.messageText = event.target.value;
        const textarea = event.target;
        if (!textarea) return;
        textarea.style.height = '40px';
        const hasNewLine    = textarea.value.includes('\n');
        const exceedsHeight = textarea.scrollHeight > textarea.clientHeight;
        if (hasNewLine || exceedsHeight) {
            const newHeight = Math.min(120, textarea.scrollHeight);
            textarea.style.height = `${newHeight}px`;
            if (newHeight > 40) textarea.classList.add('expanded');
        } else {
            textarea.classList.remove('expanded');
        }
    }

    sendMessage() {
        const textarea = this.template.querySelector('.message-textarea');
        const text     = textarea ? textarea.value.trim() : '';
        if (!text && !this.attachedFile) return;

        let content = text;
        if (this.attachedFile) {
            content = text
                ? `${text}\n\n[Attached: ${this.attachedFile.name}]`
                : `[Attached: ${this.attachedFile.name}]`;
        }

        this.addUserMessage(content, this.attachedFile);
        this.getAgentResponse(content);
        this.attachedFile = null;
        this.messageText  = '';

        if (textarea) {
            textarea.value = '';
            textarea.style.height = '88px';
            textarea.classList.remove('expanded');
            setTimeout(() => { textarea.focus(); }, 100);
        }
    }

    addUserMessage(text, attachedFile = null) {
        if (!text.trim() && !attachedFile) return;
        this.messages = [...this.messages, {
            id:           `msg_${Date.now()}`,
            text:         text || '',
            sender:       'user',
            cssClass:     'message user-message',
            timestamp:    this.getTimestamp(),
            attachedFile: attachedFile
        }];
        if (this.isFirstUserMessage) this.isFirstUserMessage = false;
        setTimeout(() => { this.scrollToBottom(); }, 50);
    }

    addBotMessage(text) {
        if (!text) return;

        let thinkingProcess = '';
        let displayText     = text;
        const thinkRegex    = /<think>([\s\S]*?)<\/think>/;
        const match         = text.match(thinkRegex);
        if (match && match[1]) {
            thinkingProcess = match[1].trim();
            displayText     = text.replace(thinkRegex, '').trim();
        }

        const messageId   = `msg_${Date.now()}`;
        const hasHtmlTags = /<[^>]+>/.test(displayText);

        if (hasHtmlTags) {
            this.messages = [...this.messages, {
                id:             messageId,
                text:           displayText,
                sender:         'agent',
                cssClass:       'message bot-message',
                timestamp:      this.getTimestamp(),
                rawHtml:        true,
                thinkingProcess
            }];
            this.scrollToBottom();
        } else {
            this.isTypewriterActive = true;
            this.messages = [...this.messages, {
                id:        messageId,
                text:      '',
                sender:    'agent',
                cssClass:  'message bot-message',
                timestamp: this.getTimestamp(),
                rawHtml:   false
            }];
            this.scrollToBottom();

            let displayedText = '';
            let charIndex     = 0;
            const typingSpeed = 3;

            const typeNextChar = () => {
                if (charIndex < displayText.length) {
                    displayedText += displayText.charAt(charIndex++);
                    const updated  = [...this.messages];
                    const msgIndex = updated.findIndex(m => m.id === messageId);
                    if (msgIndex !== -1) {
                        updated[msgIndex].text = displayedText;
                        this.messages = updated;
                    }
                    this.scrollToBottom();
                    setTimeout(typeNextChar, typingSpeed);
                } else {
                    if (thinkingProcess) {
                        const updated  = [...this.messages];
                        const msgIndex = updated.findIndex(m => m.id === messageId);
                        if (msgIndex !== -1) {
                            updated[msgIndex].thinkingProcess = thinkingProcess;
                            this.messages = updated;
                        }
                    }
                    this.isTypewriterActive = false;
                }
            };
            setTimeout(typeNextChar, typingSpeed);
        }
    }

    getAgentResponse(message) {
        if (!message || this.isAgentTyping) return;
        this.isAgentTyping = true;

        // Always show a typing indicator in the transcript
        const typingId   = `typing_${Date.now()}`;
        const typingText = this.isFirstThinkingMessage ? 'Agentforce incoming...' : 'Agentforce is thinking...';
        if (this.isFirstThinkingMessage) this.isFirstThinkingMessage = false;

        this.messages = [...this.messages, {
            id:              typingId,
            text:            typingText,
            sender:          'agent',
            cssClass:        'message bot-message typing shimmer-text',
            timestamp:       this.getTimestamp(),
            isTypingMessage: true
        }];
        this.scrollToBottom();

        // Voice mode: also show status in the strip
        if (this.isVoiceMode) {
            this.voiceStatusText = 'Agentforce is thinking...';
        }

        let retryCount = 0;

        const request = () => {
            getAgentRecommendation({
                sessionId:      this.sessionId,
                message,
                consumerKey:    this.consumerKey,
                consumerSecret: this.consumerSecret
            })
                .then(response => {
                    // Remove the typing indicator by ID
                    this.messages      = this.messages.filter(m => m.id !== typingId);
                    this.isAgentTyping = false;

                    const text = response || "I'm sorry, I don't have a response for that.";

                    // Always add the response to the chat transcript
                    this.addBotMessage(text);

                    // Additionally speak it if we are in voice mode
                    if (this.isVoiceMode) {
                        const thinkRegex = /<think>([\s\S]*?)<\/think>/;
                        const noThink    = text.replace(thinkRegex, '').trim();
                        const cleanText  = this.stripHtmlTags(noThink);
                        this._speakResponse(cleanText);
                    }
                })
                .catch(error => {
                    const errorMsg     = this.getErrorMessage(error);
                    const isSessionErr = errorMsg.toLowerCase().includes('session') ||
                                        errorMsg.toLowerCase().includes('expired') ||
                                        error.status === 404;

                    if (isSessionErr && retryCount < 1) {
                        retryCount++;
                        this.sessionId     = null;
                        this.isInitialized = false;
                        this.initializeAgentforce();
                        setTimeout(() => {
                            this.messages = this.messages.filter(m => m.id !== typingId);
                            if (this.isInitialized) {
                                this.getAgentResponse(message);
                            } else {
                                this.isAgentTyping = false;
                                this.addBotMessage("I'm sorry, I couldn't reconnect. Please try again later.");
                            }
                        }, 5000);
                    } else {
                        this.messages      = this.messages.filter(m => m.id !== typingId);
                        this.isAgentTyping = false;
                        this.addBotMessage("I'm sorry, I encountered an error while processing your request.");
                        console.error('Agent response error:', errorMsg);
                    }
                });
        };

        request();
    }

    // ─── Voice / TTS ──────────────────────────────────────────────────────────

    // Internal: drive TTS and update voice state (does not touch transcript)
    _speakResponse(cleanText) {
        if (!cleanText) return;
        this.isListening     = false;
        this.voiceStatusText = 'Agent is responding...';
        this.stopVoiceRecognition();
        this.speakWithBrowserTTS(cleanText);
    }

    startVoiceRecognition() {
        if (this.isMicrophoneMuted) return;

        try {
            if (this.recognition) {
                try { this.recognition.stop(); } catch (e) { /* swallow */ }
                this.recognition = null;
            }

            if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
                this.showToast('Not Supported', 'Voice mode is not supported in your browser.', 'warning');
                this.isVoiceMode = false;
                return;
            }

            const SR         = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SR();
            this.recognition.continuous     = true;
            this.recognition.interimResults = true;
            this.recognition.lang           = 'en-GB';

            this.recognition.onstart = () => {
                this.isListening        = true;
                this.isActivelySpeaking = false;
                this.voiceStatusText    = 'Listening to you...';
            };

            this.recognition.onresult = (event) => {
                const idx        = event.resultIndex;
                const transcript = event.results[idx][0].transcript;

                this.isActivelySpeaking = true;
                if (this.activeSpeakingTimer) clearTimeout(this.activeSpeakingTimer);
                this.activeSpeakingTimer = setTimeout(() => {
                    this.isActivelySpeaking = false;
                }, 1000);

                if (this.voicePauseTimer) {
                    clearTimeout(this.voicePauseTimer);
                    this.voicePauseTimer = null;
                }

                this.lastTranscript = transcript;

                if (event.results[idx].isFinal && transcript.trim().length > 0) {
                    this.isActivelySpeaking = false;
                    this.voicePauseTimer    = setTimeout(() => {
                        this.isListening        = false;
                        this.isActivelySpeaking = false;
                        this.isMicrophoneMuted  = true;
                        this.voiceStatusText    = 'Agentforce is thinking...';

                        this.addUserMessage(this.lastTranscript);
                        try { this.recognition.stop(); } catch (e) { /* swallow */ }
                        this.getAgentResponse(this.lastTranscript);

                        this.voicePauseTimer = null;
                        this.lastTranscript  = '';
                    }, 2500);
                }
            };

            this.recognition.onerror = (event) => {
                if (event.error !== 'aborted' && event.error !== 'no-speech') {
                    this.showToast('Voice Error', 'Voice recognition error: ' + event.error, 'error');
                    this.isVoiceMode = false;
                    this.isListening = false;
                }
            };

            this.recognition.onend = () => {
                if (this.isVoiceMode && this.isListening && !this.isSpeaking) {
                    setTimeout(() => {
                        try { this.recognition.start(); } catch (e) { /* swallow */ }
                    }, 200);
                }
            };

            setTimeout(() => {
                try { this.recognition.start(); } catch (e) { console.error(e); }
            }, 100);

        } catch (error) {
            this.showToast('Voice Error', 'Voice recognition not available.', 'error');
            this.isVoiceMode = false;
            this.isListening = false;
        }
    }

    stopVoiceRecognition() {
        if (this.voicePauseTimer)     { clearTimeout(this.voicePauseTimer);     this.voicePauseTimer     = null; }
        if (this.activeSpeakingTimer) { clearTimeout(this.activeSpeakingTimer); this.activeSpeakingTimer = null; }
        this.lastTranscript     = '';
        this.isActivelySpeaking = false;
        if (this.recognition) {
            try { this.recognition.stop(); } catch (e) { /* swallow */ }
        }
    }

    speakWithBrowserTTS(cleanText) {
        if (!('speechSynthesis' in window)) {
            this.isSpeaking  = false;
            this.isListening = true;
            this.voiceStatusText = 'Listening to you...';
            if (this.isVoiceMode) this.startVoiceRecognition();
            return;
        }

        window.speechSynthesis.cancel();

        const utterance  = new SpeechSynthesisUtterance(cleanText);
        utterance.lang   = 'en-GB';
        utterance.rate   = 1.0;
        utterance.pitch  = 1.0;
        utterance.volume = 1.0;

        utterance.onstart = () => {
            this.isSpeaking      = true;
            this.voiceStatusText = 'Agent is responding...';
        };

        const onFinish = () => {
            this.isSpeaking = false;
            if (!this.isMicrophoneMuted) {
                this.isListening     = true;
                this.voiceStatusText = 'Listening to you...';
                if (this.isVoiceMode) this.startVoiceRecognition();
            } else {
                this.voiceStatusText = 'Microphone muted';
            }
        };

        utterance.onend   = onFinish;
        utterance.onerror = (ev) => { console.error('TTS error:', ev); onFinish(); };

        const pickFemaleVoice = (voices) => {
            // Ranked preference — most professional/natural English female voices first
            const candidates = [
                // ── Edge / Windows (Neural, most natural) ──────────────────────
                'Microsoft Sonia Online (Natural) - English (United Kingdom)',   // UK, warm professional
                'Microsoft Libby Online (Natural) - English (United Kingdom)',   // UK, clear & modern
                'Microsoft Mia Online (Natural) - English (United Kingdom)',     // UK
                'Microsoft Jane Online (Natural) - English (United States)',     // US, professional
                'Microsoft Jenny Online (Natural) - English (United States)',    // US, conversational
                'Microsoft Aria Online (Natural) - English (United States)',     // US, natural
                'Microsoft Clara Online (Natural) - English (Canada)',           // CA
                'Microsoft Natasha Online (Natural) - English (Australia)',      // AU
                'Microsoft Neerja Online (Natural) - English (India)',           // IN
                // ── Chrome (Google Neural voices) ──────────────────────────────
                'Google UK English Female',
                'Google US English Female',
                // ── Safari macOS / iOS (built-in, high quality) ────────────────
                'Serena',          // macOS UK English — very professional
                'Martha',          // macOS UK English
                'Kate',            // macOS UK English
                'Karen',           // macOS AU English
                'Moira',           // macOS IE English
                'Samantha',        // macOS US English — clear, neutral
                'Victoria',        // macOS US English
                'Allison',         // macOS US English
                'Susan',           // macOS US English
                'Zoe',             // macOS US English
                'Ava',             // macOS US English (enhanced)
                // ── Firefox / Linux ────────────────────────────────────────────
                'Microsoft Zira Desktop - English (United States)',
                'Microsoft Hazel Desktop - English (Great Britain)',
            ];
            for (const name of candidates) {
                const match = voices.find(v => v.name === name || v.name.startsWith(name));
                if (match) return match;
            }
            // Last resort: any English female-labelled voice
            return voices.find(v => v.lang === 'en-GB' && /female|woman/i.test(v.name)) ||
                   voices.find(v => v.lang.startsWith('en') && /female|woman/i.test(v.name));
        };

        const doSpeak = () => {
            const voices = window.speechSynthesis.getVoices();
            const female = pickFemaleVoice(voices);
            if (female) utterance.voice = female;
            window.speechSynthesis.speak(utterance);
        };

        const voices = window.speechSynthesis.getVoices();
        if (voices.length > 0) {
            doSpeak();
        } else {
            // Voices not loaded yet — wait then speak
            window.speechSynthesis.onvoiceschanged = () => {
                window.speechSynthesis.onvoiceschanged = null;
                doSpeak();
            };
        }
    }

    stopAudioPlayback() {
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        try {
            document.querySelectorAll('audio').forEach(a => {
                try { a.pause(); a.currentTime = 0; a.removeAttribute('src'); a.load(); } catch (e) { /* swallow */ }
            });
        } catch (e) { /* swallow */ }
        if (this.currentAudio) {
            try { this.currentAudio.pause(); } catch (e) { /* swallow */ }
            this.currentAudio = null;
        }
        if (this.isSpeaking) {
            this.isSpeaking  = false;
            this.isListening = true;
            if (this.isVoiceMode) this.voiceStatusText = 'Listening to you...';
        }
    }

    handleContinueSpeaking() {
        this.stopAudioPlayback();
        this.isSpeaking = false;
        if (!this.isMicrophoneMuted) {
            this.isListening     = true;
            this.voiceStatusText = 'Listening to you...';
            setTimeout(() => { if (this.isVoiceMode) this.startVoiceRecognition(); }, 300);
        } else {
            this.voiceStatusText = 'Microphone muted';
        }
    }

    handleToggleMicrophone() {
        this.isMicrophoneMuted = !this.isMicrophoneMuted;
        if (this.isMicrophoneMuted) {
            this.stopVoiceRecognition();
            this.isListening        = false;
            this.isActivelySpeaking = false;
            this.voiceStatusText    = 'Microphone muted';
        } else if (!this.isSpeaking) {
            this.isListening        = true;
            this.isActivelySpeaking = false;
            this.voiceStatusText    = 'Listening to you...';
            this.startVoiceRecognition();
        }
    }

    // ─── File handling ────────────────────────────────────────────────────────

    handleAttachFile() {
        const input = this.template.querySelector('.file-input-hidden');
        if (input) input.click();
    }

    handleFileSelect(event) {
        const file = event.target.files[0];
        if (!file) return;

        if (file.size > 10 * 1024 * 1024) {
            this.showToast('File Too Large', 'Please select a file smaller than 10MB.', 'error');
            return;
        }

        const allowed = [
            'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp',
            'application/pdf', 'text/plain',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        ];
        if (!allowed.includes(file.type)) {
            this.showToast('Unsupported File Type', 'Please select an image, PDF, or document file.', 'error');
            return;
        }

        const reader  = new FileReader();
        reader.onload = (e) => {
            this.attachedFile = {
                name:          file.name,
                size:          file.size,
                type:          file.type,
                sizeFormatted: this.formatFileSize(file.size),
                isImage:       file.type.startsWith('image/'),
                dataUrl:       e.target.result,
                file
            };
        };
        reader.readAsDataURL(file);
        event.target.value = '';
    }

    handleRemoveFile() { this.attachedFile = null; }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k     = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i     = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    // ─── Theme / options ──────────────────────────────────────────────────────

    handleToggleTheme() {
        this.isDarkMode = !this.isDarkMode;
        try { localStorage.setItem('messengerChatPortalDarkMode', this.isDarkMode); } catch (e) { /* swallow */ }
        this.showOptionsMenu = false;
    }

    toggleOptionsMenu() { this.showOptionsMenu = !this.showOptionsMenu; }

    // ─── End chat ─────────────────────────────────────────────────────────────

    showEndChatConfirmation() {
        this.stopAudioPlayback();
        this.showEndChatModal = true;
        this.showOptionsMenu  = false;
    }

    cancelEndChat() { this.showEndChatModal = false; }

    endChat() {
        if (this.isSessionEnding) return;
        this.isSessionEnding = true;

        this.stopAudioPlayback();
        this.stopVoiceRecognition();
        if (window.speechSynthesis) window.speechSynthesis.cancel();

        const finish = () => {
            this.isSessionEnding        = false;
            this.showEndChatModal       = false;
            this.messages               = [];
            this.isInitialized          = false;
            this.sessionId              = null;
            this.isVoiceMode            = false;
            this.isListening            = false;
            this.isSpeaking             = false;
            this.isMicrophoneMuted      = false;
            this.showEmergencyTriage    = true;
            this.welcomeMessageAdded    = false;
            this.isFirstThinkingMessage = true;
            this.isFirstUserMessage     = true;
            this.sessionId = 'session_' + this.generateUUID();
            this.initializeAgentforce(true);
        };

        if (this.sessionId) {
            endAgentSession({ sessionId: this.sessionId })
                .then(finish)
                .catch(error => { console.error('endAgentSession error:', this.reduceError(error)); finish(); });
        } else {
            finish();
        }
    }

    // ─── Thinking-process toggle ──────────────────────────────────────────────

    toggleThinkingProcess(event) {
        try {
            const id   = event.currentTarget.dataset.id;
            const icon = event.currentTarget.querySelector('.thinking-toggle-icon');
            if (icon) icon.classList.toggle('expanded');
            const content = this.template.querySelector(`.thinking-process-content[data-id="${id}"]`);
            if (content) content.classList.toggle('expanded');
        } catch (e) { console.error(e); }
    }

    // ─── Scroll ───────────────────────────────────────────────────────────────

    scrollToBottom() {
        setTimeout(() => {
            const el = this.template.querySelector('.portal-messages');
            if (el) el.scrollTop = el.scrollHeight;
        }, 50);
    }

    // ─── renderedCallback ─────────────────────────────────────────────────────

    renderedCallback() {
        if (this.template.host) {
            this.template.host.style.setProperty('--portalThemeColor', this.resolvedThemeColor);
        }
        this.formattedMessages.forEach(message => {
            if (message.isAgentMessage && !message.isTypingMessage && message.rawHtml) {
                const container = this.template.querySelector(
                    `.message[data-id="${message.id}"] div.lwc-manual-render`
                );
                if (container && !container.hasChildNodes()) {
                    container.innerHTML = message.text || '';
                    this.enhanceHtmlContent(container);
                }
            }
        });
    }

    enhanceHtmlContent(container) {
        container.querySelectorAll('a').forEach(a => {
            a.setAttribute('target', '_blank');
            a.setAttribute('rel', 'noopener noreferrer');
        });
        container.querySelectorAll('ul, ol').forEach(list => {
            list.style.paddingLeft   = '20px';
            list.style.listStyleType = list.tagName === 'UL' ? 'disc' : 'decimal';
        });
        container.querySelectorAll('h1,h2,h3,h4,h5,h6').forEach(h => {
            h.style.fontWeight = 'bold';
            h.style.margin     = '10px 0';
        });
    }

    // ─── Computed getters ─────────────────────────────────────────────────────

    get resolvedThemeColor() {
        const legacy = ['#0076d3', '#0070d2', ''];
        return (!this.themeColor || legacy.includes(this.themeColor.toLowerCase()))
            ? '#1d70b8' : this.themeColor;
    }

    get headerStyle() {
        if (this.gradientStartColor && this.gradientEndColor) {
            return `background: linear-gradient(90deg, ${this.gradientStartColor} 0%, ${this.gradientEndColor} 100%) !important;`;
        }
        return `background-color: ${this.resolvedThemeColor} !important;`;
    }

    get userMessageStyle() {
        return `background-color: ${this.resolvedThemeColor} !important;`;
    }

    get portalContainerClass() {
        let cls = 'portal-container';
        if (this.isDarkMode)           cls += ' dark-mode';
        if (!this.showEmergencyTriage) cls += ' portal-container--active';
        return cls;
    }

    get avatarStageClass() {
        return this.isSpeaking
            ? 'avatar-stage avatar-stage--speaking'
            : 'avatar-stage avatar-stage--idle';
    }

    get avatarStatusLabel() {
        if (this.isSpeaking)    return 'Speaking';
        if (this.isAgentTyping) return 'Thinking…';
        if (this.isListening)   return 'Listening';
        return 'Idle';
    }

    get avatarStatusBadgeClass() {
        if (this.isSpeaking)    return 'avatar-badge avatar-badge--speaking';
        if (this.isAgentTyping) return 'avatar-badge avatar-badge--thinking';
        if (this.isListening)   return 'avatar-badge avatar-badge--listening';
        return 'avatar-badge avatar-badge--idle';
    }

    get inputPlaceholder() {
        if (!this.isInitialized) return 'Initialising Agent Hope…';
        return 'Send a message to Hope';
    }

    get isInputDisabled() {
        return this.isTyping || this.isTypewriterActive || this.isAgentTyping;
    }

    // Options menu: switch mode entry
    get switchModeIcon() {
        return this.isVoiceMode ? 'utility:chat' : 'utility:unmuted';
    }
    get switchModeText() {
        return this.isVoiceMode ? 'Switch to Chat' : 'Switch to Voice';
    }

    // Voice strip (bottom of left panel in voice mode)
    get voiceStripDotClass() {
        if (this.isSpeaking)    return 'voice-strip-dot voice-strip-dot--speaking';
        if (this.isListening)   return 'voice-strip-dot voice-strip-dot--listening';
        return 'voice-strip-dot voice-strip-dot--thinking';
    }

    get voiceStripTextClass() {
        return this.voiceStatusText.includes('thinking')
            ? 'voice-strip-label shimmer-text'
            : 'voice-strip-label';
    }

    get themeIcon()     { return 'utility:light_bulb'; }
    get themeMenuText() { return this.isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'; }
    get muteIcon()      { return this.isMicrophoneMuted ? 'utility:muted' : 'utility:unmuted'; }
    get muteButtonText(){ return this.isMicrophoneMuted ? 'Unmute' : 'Mute'; }

    get showMuteButton() {
        return !this.isSpeaking && !this.voiceStatusText.includes('thinking');
    }

    get voicePulseCircleClass() {
        const base = 'voice-pulse-circle';
        if (this.isSpeaking)                               return `${base} speaking`;
        if (this.isListening && this.isActivelySpeaking)   return `${base} listening active`;
        if (this.isListening)                              return `${base} listening`;
        if (this.voiceStatusText.includes('thinking'))     return `${base} thinking`;
        return base;
    }

    get formattedMessages() {
        return this.messages.map(message => {
            const isAgentMessage  = message.sender === 'agent';
            const isTypingMessage = (message.cssClass && message.cssClass.includes('typing')) ||
                                    (message.text && message.text.includes('thinking'));

            if (isAgentMessage && !isTypingMessage && message.text) {
                const thinkRegex = /<think>([\s\S]*?)<\/think>/;
                const match      = message.text.match(thinkRegex);
                if (match && match[1]) {
                    const idx = this.messages.findIndex(m => m.id === message.id);
                    if (idx !== -1 && !this.messages[idx].thinkingProcess) {
                        this.messages[idx].thinkingProcess = match[1].trim();
                        this.messages[idx].text            = message.text.replace(thinkRegex, '').trim();
                    }
                }
            }

            return {
                ...message,
                isAgentMessage,
                isTypingMessage,
                hasThinkingProcess: !!message.thinkingProcess,
                rawHtml:  !!message.rawHtml,
                cssClass: message.cssClass ||
                    (message.sender === 'user' ? 'message user-message' : 'message bot-message')
            };
        });
    }

    // ─── Utilities ────────────────────────────────────────────────────────────

    getTimestamp() {
        const now = new Date();
        return `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
    }

    generateUUID() {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
            const r = Math.random() * 16 | 0;
            return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
        });
    }

    stripHtmlTags(html) {
        if (!html) return '';
        try {
            const tmp = document.createElement('div');
            tmp.innerHTML = html.replace(/<think>([\s\S]*?)<\/think>/g, '');
            tmp.querySelectorAll('script').forEach(s => s.remove());
            return tmp.textContent || tmp.innerText || '';
        } catch (e) {
            return html.replace(/<\/?[^>]+(>|$)/g, '');
        }
    }

    reduceError(error) {
        if (typeof error === 'string') return error;
        if (Array.isArray(error.body)) return error.body.map(e => e.message).join(', ');
        if (error.body && typeof error.body.message === 'string') return error.body.message;
        if (typeof error.message === 'string') return error.message;
        return 'Unknown error';
    }

    getErrorMessage(error) {
        if (!error) return 'Unknown error';
        if (typeof error === 'string') return error;
        if (error.body && error.body.message) return error.body.message;
        if (error.message) return error.message;
        if (error.status) return `HTTP Error: ${error.status} ${error.statusText || ''}`;
        return 'Unknown error occurred';
    }

    showToast(title, message, variant) {
        this.dispatchEvent(new ShowToastEvent({ title, message, variant }));
    }

    saveChatTranscript() {
        saveChatTranscript({ messages: JSON.stringify(this.messages) })
            .then(r  => { console.log('Transcript saved:', r); })
            .catch(e => { console.error('Error saving transcript:', e); });
    }
}
