/**
 * @description ASA Lead Form Component
 * Displays lead form for capturing user information
 * Receives data from Flow via Lightning Type
 */
import { LightningElement, api, track } from 'lwc';

export default class AsaLeadForm extends LightningElement {
    @api value; // Receives AsaLeadFormData object from Lightning Type
    
    @track title = '';
    @track fields = [];
    @track submitText = 'Submit';
    @track errorMessage = '';
    @track formValues = {};
    
    /**
     * Lifecycle hook - parses JSON data from Flow
     */
    connectedCallback() {
        // If no value provided, show default test form for preview
        if (!this.value || !this.value.leadFormJSON) {
            this.title = 'Contact Information';
            this.submitText = 'Submit';
                    this.fields = [
                        {
                            id: 'country',
                            label: 'Where is your business based?',
                            type: 'select',
                            options: ['Canada', 'USA'],
                            required: true,
                            key: 'field-country'
                        },
                        {
                            id: 'firstName',
                            label: 'First Name',
                            type: 'text',
                            required: true,
                            width: 'half',
                            showIf: {field: 'country', value: 'Canada'},
                            key: 'field-firstName'
                        },
                        {
                            id: 'lastName',
                            label: 'Last Name',
                            type: 'text',
                            required: true,
                            width: 'half',
                            showIf: {field: 'country', value: 'Canada'},
                            key: 'field-lastName'
                        },
                        {
                            id: 'email',
                            label: 'Email',
                            type: 'email',
                            required: true,
                            showIf: {field: 'country', value: 'Canada'},
                            key: 'field-email'
                        },
                        {
                            id: 'phone',
                            label: 'Phone Number',
                            type: 'phone',
                            required: true,
                            showIf: {field: 'country', value: 'Canada'},
                            key: 'field-phone'
                        },
                        {
                            id: 'companyName',
                            label: 'Company Name',
                            type: 'text',
                            required: true,
                            showIf: {field: 'country', value: 'Canada'},
                            key: 'field-companyName'
                        },
                        {
                            id: 'title',
                            label: 'Title',
                            type: 'text',
                            required: true,
                            showIf: {field: 'country', value: 'Canada'},
                            key: 'field-title'
                        }
                    ];
            this.fields.forEach(field => {
                this.formValues[field.id] = '';
            });
            console.log('ASA Lead Form: No value provided, loading default test form');
            return;
        }
        
        try {
            
            const data = JSON.parse(this.value.leadFormJSON);
            
            // Handle test mode
            if (data.mode === 'test') {
                this.loadTestForm();
                console.log('ASA Lead Form: Loaded test mode');
            } else {
                // Normal mode - use provided data
                this.title = data.title || '';
                this.submitText = data.submitText || 'Submit';
                
                    if (data.fields && Array.isArray(data.fields) && data.fields.length > 0) {
                        this.fields = data.fields.map(field => ({
                            id: field.id,
                            label: field.label,
                            type: field.type || 'text',
                            required: field.required || false,
                            options: field.options || [],
                            showIf: field.showIf || null,
                            width: field.width || 'full',
                            key: `field-${field.id}`
                        }));
                    
                    // Initialize form values
                    this.fields.forEach(field => {
                        this.formValues[field.id] = '';
                    });
                    
                    console.log('ASA Lead Form: Loaded form with', this.fields.length, 'fields');
                } else {
                    this.errorMessage = 'No fields provided';
                    console.log('ASA Lead Form: No fields in data');
                }
            }
        } catch (error) {
            console.error('ASA Lead Form error parsing data:', error.message);
            this.errorMessage = 'Error loading form';
        }
    }
    
    /**
     * Check if title should be shown
     */
    get showTitle() {
        return this.title;
    }
    
    /**
     * Check if there are fields
     */
    get hasFields() {
        return this.fields.length > 0;
    }
    
    /**
     * Get visible fields with conditional logic applied
     */
    get visibleFields() {
        return this.fields.filter(field => this.isFieldVisible(field)).map((field, index) => ({
            ...field,
            isVisible: true,
            isHalfWidth: field.width === 'half',
            fieldClass: field.width === 'half' ? 'form-field half-width' : 'form-field',
            isSelect: field.type === 'select',
            isInput: field.type !== 'select',
            optionsList: field.options ? field.options.map(opt => ({
                label: opt,
                value: opt,
                key: `${field.id}-${opt}`
            })) : []
        }));
    }
    
    /**
     * Check if a field should be visible based on showIf condition
     */
    isFieldVisible(field) {
        if (!field.showIf) {
            return true; // Always visible if no condition
        }
        
        const conditionField = field.showIf.field;
        const conditionValue = field.showIf.value;
        const currentValue = this.formValues[conditionField];
        
        return currentValue === conditionValue;
    }
    
    /**
     * Handle input change
     */
    handleInputChange(event) {
        const fieldId = event.target.dataset.id;
        this.formValues[fieldId] = event.target.value;
        
        // Force re-render to update conditional visibility
        this.fields = [...this.fields];
    }
    
    /**
     * Check if form is valid
     */
    isFormValid() {
        for (let field of this.fields) {
            if (field.required && !this.formValues[field.id]) {
                return false;
            }
        }
        return true;
    }
    
    /**
     * Handle form submit
     */
    handleSubmit() {
        if (!this.isFormValid()) {
            this.errorMessage = 'Please fill in all required fields';
            return;
        }
        
        this.errorMessage = '';
        
        // Build message with form values
        const formData = this.fields
            .map(field => `${field.label} ${this.formValues[field.id]}`)
            .join(', ');
        
        const message = `Form submitted: ${formData}`;
        this.sendMessage(message);
    }
    
    /**
     * Send message to Agentforce
     */
    sendMessage(message) {
        console.log('=== sendMessage called ===');
        console.log('Message:', message);
        
        try {
            if (typeof embeddedservice_configuration !== 'undefined' && 
                embeddedservice_configuration.util && 
                embeddedservice_configuration.util.sendTextMessage) {
                
                console.log('Calling sendTextMessage...');
                embeddedservice_configuration.util.sendTextMessage(message)
                    .then(() => {
                        console.log('ASA Lead Form: Successfully sent message:', message);
                    })
                    .catch((error) => {
                        console.error('ASA Lead Form: Error sending message:', error);
                    });
            } else {
                console.warn('ASA Lead Form: embeddedservice_configuration not available');
            }
        } catch (error) {
            console.error('ASA Lead Form: Error in sendMessage:', error.message);
        }
    }
}