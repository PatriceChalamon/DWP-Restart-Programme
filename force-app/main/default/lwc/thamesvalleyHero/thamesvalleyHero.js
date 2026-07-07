import { LightningElement, api } from 'lwc';

export default class ThamesvalleyHero extends LightningElement {
    // Agentforce configuration
    @api agentId = '';
    @api consumerKey = '';
    @api consumerSecret = '';
    @api murfApiKey = '';
    @api allowVoiceMode = false;

    // State management
    @api isModalOpen = false;
    @api searchTerm = '';

    // Modal handlers
    openAgentforceModal() {
        this.isModalOpen = true;
    }

    closeAgentforceModal() {
        this.isModalOpen = false;
    }

    // Search handler
    handleSearchChange(event) {
        this.searchTerm = event.target.value;
    }

    // Tag click handler
    handleTagClick(event) {
        const tag = event.target.dataset.tag;
        if (tag) {
            this.searchTerm = tag;
        }
    }
    
    renderedCallback() {
        // Ensure the messengerChat component is properly initialized when modal opens
        if (this.isModalOpen) {
            // Give the DOM time to render before trying to access the child component
            setTimeout(() => {
                const messengerChat = this.template.querySelector('c-messenger-chat');
                if (messengerChat && !messengerChat.isInitialized) {
                    // Force initialization if needed
                    if (messengerChat.isSearchBarMode && !messengerChat.isInitialized) {
                        messengerChat.initializeAgentforce(true);
                    }
                }
            }, 100);
        }
    }
}