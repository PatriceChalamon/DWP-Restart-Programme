import { LightningElement, track, api } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

export default class ThamesValleyPrechat extends LightningElement {
    // Expose API methods for Embedded Service
    static lightningSnapin_PreChat = true;
    static lightningSnapin_MessagingPreChat = true;

    @track showEmergencyCheck = true;
    @track showContactForm = false;
    @track showEmergencyModal = false;

    @track name = '';
    @track email = '';
    @track phone = '';

    // Store prechat API reference
    @api prechatAPI;

    // Handle About button click
    handleAboutClick() {
        console.log('About clicked');
        
        // Fire custom event or open modal
        this.dispatchEvent(new CustomEvent('aboutclick', {
            bubbles: true,
            composed: true
        }));

        // Or show toast with information
        this.showToast(
            'About This Service',
            'This chat service connects you with Thames Valley Police. For emergencies, always call 999.',
            'info'
        );
    }

    // Handle emergency button click
    handleEmergency() {
        console.log('Emergency declared');
        this.showEmergencyModal = true;
    }

    // Handle continue button click (proceed to contact form)
    handleContinue() {
        console.log('Continuing to contact form');
        this.showEmergencyCheck = false;
        this.showContactForm = true;

        // Fire event to notify parent component
        this.dispatchEvent(new CustomEvent('emergencycheckcomplete', {
            detail: { isEmergency: false },
            bubbles: true,
            composed: true
        }));
    }

    // Close emergency modal
    handleCloseModal() {
        this.showEmergencyModal = false;
    }

    // Prevent modal close when clicking inside modal content
    handleModalContentClick(event) {
        event.stopPropagation();
    }

    // Form field handlers
    handleNameChange(event) {
        this.name = event.target.value;
    }

    handleEmailChange(event) {
        this.email = event.target.value;
    }

    handlePhoneChange(event) {
        this.phone = event.target.value;
    }

    // Check if start button should be disabled
    get isStartDisabled() {
        // Name is required, and at least email or phone must be provided
        return !this.name.trim() || (!this.email.trim() && !this.phone.trim());
    }

    // Handle form submission
    handleSubmit(event) {
        event.preventDefault();

        // Validate required fields
        if (!this.name.trim()) {
            this.showToast('Required Field', 'Please enter your name', 'error');
            return;
        }

        if (!this.email.trim() && !this.phone.trim()) {
            this.showToast('Required Field', 'Please enter either an email or phone number', 'error');
            return;
        }

        // Validate email format if provided
        if (this.email.trim() && !this.isValidEmail(this.email)) {
            this.showToast('Invalid Email', 'Please enter a valid email address', 'error');
            return;
        }

        console.log('Pre-chat form submitted:', {
            name: this.name,
            email: this.email,
            phone: this.phone
        });

        // For standard implementation, fire custom event
        this.dispatchEvent(new CustomEvent('prechatsubmit', {
            detail: {
                name: this.name,
                email: this.email,
                phone: this.phone
            },
            bubbles: true,
            composed: true
        }));

        // For Snap-in implementation, call startChat if API is available
        if (this.prechatAPI) {
            this.startSnapinChat();
        } else {
            // Show success message for non-Snap-in usage
            this.showToast(
                'Starting Chat',
                'Connecting you to an agent...',
                'success'
            );
        }
    }

    /**
     * Required method for Embedded Service Pre-Chat API
     * This method is called by the Snap-in framework
     */
    @api
    startChat() {
        console.log('startChat called by Snap-in framework');
        
        // Validate fields before starting chat
        if (!this.name.trim() || (!this.email.trim() && !this.phone.trim())) {
            return false; // Validation failed
        }

        return true; // Validation passed, proceed with chat
    }

    /**
     * Internal method to start chat for Snap-in
     */
    startSnapinChat() {
        // Prepare pre-chat fields data
        const preChatFields = [
            {
                label: 'Name',
                value: this.name,
                displayToAgent: true
            }
        ];

        if (this.email.trim()) {
            preChatFields.push({
                label: 'Email',
                value: this.email,
                displayToAgent: true
            });
        }

        if (this.phone.trim()) {
            preChatFields.push({
                label: 'Phone',
                value: this.phone,
                displayToAgent: true
            });
        }

        // Call the Snap-in API to start chat with pre-chat data
        if (this.prechatAPI && typeof this.prechatAPI.setPreChatFields === 'function') {
            this.prechatAPI.setPreChatFields(preChatFields);
            this.prechatAPI.startChat();
        }
    }

    /**
     * Required method for Embedded Service Pre-Chat API
     * Returns the pre-chat field values
     */
    @api
    getPreChatFields() {
        console.log('getPreChatFields called by Snap-in framework');
        
        const fields = [
            {
                label: 'Name',
                value: this.name,
                displayToAgent: true,
                transcriptFields: ['Name__c']
            }
        ];

        if (this.email.trim()) {
            fields.push({
                label: 'Email',
                value: this.email,
                displayToAgent: true,
                transcriptFields: ['Email__c']
            });
        }

        if (this.phone.trim()) {
            fields.push({
                label: 'Phone', 
                value: this.phone,
                displayToAgent: true,
                transcriptFields: ['Phone__c']
            });
        }

        return fields;
    }

    /**
     * Optional method to validate fields
     * Called by Snap-in framework before starting chat
     */
    @api
    validate() {
        console.log('validate called by Snap-in framework');
        
        const isValid = this.name.trim() && (this.email.trim() || this.phone.trim());
        
        if (!isValid) {
            this.showToast('Validation Error', 'Please fill in all required fields', 'error');
        }

        return isValid;
    }

    // Email validation helper
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    // Toast notification helper
    showToast(title, message, variant) {
        const event = new ShowToastEvent({
            title: title,
            message: message,
            variant: variant
        });
        this.dispatchEvent(event);
    }
}