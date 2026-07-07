import { LightningElement, track, api } from 'lwc';

export default class EmployeeportalHero extends LightningElement {
    @track searchTerm = '';
    @track isAiMode = true; // Default to AI mode
    
    // Agentforce configuration
    @api agentId = '';
    @api consumerKey = '';
    @api consumerSecret = '';
    @api murfApiKey = '';
    @api allowVoiceMode = false;
    
    // Computed classes for labels
    get aiLabelClass() {
        return this.isAiMode ? 'toggle-label active' : 'toggle-label';
    }

    get standardLabelClass() {
        return !this.isAiMode ? 'toggle-label active' : 'toggle-label';
    }

    // Toggle Handler
    handleSearchModeToggle(event) {
        this.isAiMode = event.target.checked;
        this.searchTerm = ''; // Clear search when switching
    }

    // Standard Search Handler
    handleSearchChange(event) {
        this.searchTerm = event.target.value;
    }

    // Tag Click Handler (Handles both modes)
    handleTagClick(event) {
        event.preventDefault();
        const tag = event.target.dataset.tag;
        this.processSelection(tag);
    }

    // NEW: Handle selection from the Child Card Component
    handleCardSelection(event) {
        const selectedLabel = event.detail.label;
        this.processSelection(selectedLabel);
    }

    // Centralized logic for processing any selection (Tag or Card Dropdown)
    processSelection(text) {
        console.log('Processing selection:', text);
        
        if (this.isAiMode) {
            // AI Mode: Send to messengerChat
            const messengerChat = this.template.querySelector('c-messenger-chat');
            if (messengerChat) {
                this.populateSearchBox(messengerChat, text, 0);
            }
        } else {
            // Standard Mode: Fill input
            this.searchTerm = text;
            setTimeout(() => {
                const input = this.template.querySelector('.standard-search-input');
                if(input) input.focus();
            }, 50);
        }
    }

    /**
     * Populate the AI search box and trigger submission
     */
    populateSearchBox(messengerChat, text, attemptCount) {
        const maxAttempts = 5;
        
        if (attemptCount >= maxAttempts) {
            console.error('Could not find search input after', maxAttempts, 'attempts');
            return;
        }
        
        setTimeout(() => {
            try {
                // Access shadowRoot to find the input inside the child component
                if (!messengerChat.shadowRoot) {
                    this.populateSearchBox(messengerChat, text, attemptCount + 1);
                    return;
                }
                
                const searchInput = messengerChat.shadowRoot.querySelector('.search-bar-input');
                
                if (!searchInput) {
                    this.populateSearchBox(messengerChat, text, attemptCount + 1);
                    return;
                }
                
                // 1. Set the value
                searchInput.value = text;
                
                // 2. Dispatch 'input' event to update component state
                searchInput.dispatchEvent(new Event('input', { 
                    bubbles: true, 
                    composed: true 
                }));
                
                // 3. Focus the input
                searchInput.focus();
                
                // 4. Simulate 'Enter' key press to trigger sendMessage() in the child
                setTimeout(() => {
                    const enterEvent = new KeyboardEvent('keydown', {
                        key: 'Enter',
                        code: 'Enter',
                        keyCode: 13,
                        which: 13,
                        bubbles: true,
                        composed: true,
                        cancelable: true
                    });
                    searchInput.dispatchEvent(enterEvent);
                }, 50);
                
            } catch (error) {
                console.error('Error populating search box:', error);
                this.populateSearchBox(messengerChat, text, attemptCount + 1);
            }
        }, 100 * (attemptCount + 1));
    }

    handleReportCrime() { console.log('Report clicked'); }
    handleContactUs() { console.log('Contact clicked'); }
}