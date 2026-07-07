/**
 * @description Police Incident Details Form Component
 * Displays form for capturing incident details and reporter information
 * Receives data from Flow via Lightning Type
 * Used for Thames Valley Police crime and incident reporting
 */
import { LightningElement, api, track } from 'lwc';

export default class PoliceIncidentDetailsForm extends LightningElement {
    @api value; // Receives PoliceIncidentDetailsForm object from Lightning Type
    
    @track title = '';
    @track fields = [];
    @track submitText = 'Submit';
    @track errorMessage = '';
    @track formValues = {};
    
    /**
     * Lifecycle hook - parses JSON data from Flow
     */
    connectedCallback() {
        console.log('=== Police Incident Details Form: Component Loaded ===');
        console.log('this.value:', this.value);
        console.log('this.value type:', typeof this.value);
        
        // If no value provided, show default test form for preview
        if (!this.value || !this.value.incidentDetailsFormJSON) {
            this.loadDefaultTestForm();
            console.log('Police Incident Details Form: No value provided, loading default test form');
            return;
        }
        
        try {
            console.log('Value exists, checking for incidentDetailsFormJSON...');
            console.log('this.value.incidentDetailsFormJSON:', this.value.incidentDetailsFormJSON);
            
            const data = JSON.parse(this.value.incidentDetailsFormJSON);
            console.log('Successfully parsed JSON:', data);
            
            // Handle test mode
            if (data.mode === 'test') {
                this.loadDefaultTestForm();
                console.log('Police Incident Details Form: Loaded test mode');
            } else {
                // Normal mode - use provided data
                this.title = data.title || '';
                this.submitText = data.submitText || 'Submit Report';
                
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
                    
                    console.log('Police Incident Details Form: Loaded form with', this.fields.length, 'fields');
                } else {
                    this.errorMessage = 'No form fields provided';
                    console.error('Police Incident Details Form: No fields in data');
                }
            }
        } catch (error) {
            console.error('Police Incident Details Form error parsing data:', error.message);
            console.error('Error stack:', error.stack);
            this.errorMessage = 'Error loading form: ' + error.message;
        }
        
        console.log('=== End of connectedCallback ===');
    }
    
    /**
     * Load default test form
     */
    loadDefaultTestForm() {
        this.title = 'Incident Details';
        this.submitText = 'Submit Report';
        this.fields = [
            {
                id: 'incidentType',
                label: 'Type of Incident',
                type: 'select',
                options: ['Noise complaint', 'Vandalism', 'Public disturbance'],
                required: true,
                key: 'field-incidentType'
            },
            {
                id: 'description',
                label: 'Please describe what happened',
                type: 'text',
                required: true,
                key: 'field-description'
            },
            {
                id: 'location',
                label: 'Location or address',
                type: 'text',
                required: true,
                key: 'field-location'
            },
            {
                id: 'contactName',
                label: 'Your name',
                type: 'text',
                required: true,
                width: 'half',
                key: 'field-contactName'
            },
            {
                id: 'contactPhone',
                label: 'Contact phone',
                type: 'phone',
                required: true,
                width: 'half',
                key: 'field-contactPhone'
            }
        ];
        this.fields.forEach(field => {
            this.formValues[field.id] = '';
        });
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
            isTextarea: field.type === 'textarea',
            isInput: field.type !== 'select' && field.type !== 'textarea',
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
        
        console.log('Field changed:', fieldId, '=', event.target.value);
        
        // Force re-render to update conditional visibility
        this.fields = [...this.fields];
    }
    
    /**
     * Check if form is valid
     */
    isFormValid() {
        const visibleFields = this.fields.filter(field => this.isFieldVisible(field));
        
        for (let field of visibleFields) {
            if (field.required && !this.formValues[field.id]) {
                console.log('Validation failed - missing required field:', field.id);
                return false;
            }
        }
        return true;
    }
    
    /**
     * Handle form submit
     */
    handleSubmit() {
        console.log('=== Form Submit Clicked ===');
        console.log('Form values:', this.formValues);
        
        if (!this.isFormValid()) {
            this.errorMessage = 'Please fill in all required fields';
            console.log('Form validation failed');
            return;
        }
        
        this.errorMessage = '';
        
        // Build message with form values in structured format
        const formData = this.fields
            .filter(field => this.isFieldVisible(field))
            .map(field => `${field.label}: ${this.formValues[field.id]}`)
            .join('\n');
        
        const message = `Incident Report Submitted:\n\n${formData}`;
        
        console.log('Sending form data:', message);
        this.sendMessage(message);
    }
    
    /**
     * Send message to Agentforce
     */
    sendMessage(message) {
        console.log('=== Police Incident Details Form: sendMessage called ===');
        console.log('Message:', message);
        console.log('typeof embeddedservice_configuration:', typeof embeddedservice_configuration);
        
        try {
            if (typeof embeddedservice_configuration !== 'undefined') {
                console.log('embeddedservice_configuration exists');
                
                if (embeddedservice_configuration.util && 
                    embeddedservice_configuration.util.sendTextMessage) {
                    
                    console.log('Calling sendTextMessage...');
                    embeddedservice_configuration.util.sendTextMessage(message)
                        .then(() => {
                            console.log('Police Incident Details Form: Successfully sent message');
                            // Clear form after successful submission
                            this.clearForm();
                        })
                        .catch((error) => {
                            console.error('Police Incident Details Form: Error sending message:', error);
                            this.errorMessage = 'Error submitting form. Please try again.';
                        });
                } else {
                    console.warn('sendTextMessage not available');
                    this.errorMessage = 'Unable to submit form at this time.';
                }
            } else {
                console.log('Police Incident Details Form: embeddedservice_configuration not available. Message would be:', message);
            }
        } catch (error) {
            console.error('Police Incident Details Form: Error in sendMessage:', error.message);
            console.error('Error stack:', error.stack);
            this.errorMessage = 'Error submitting form.';
        }
    }
    
    /**
     * Clear form after submission
     */
    clearForm() {
        this.fields.forEach(field => {
            this.formValues[field.id] = '';
        });
        console.log('Form cleared');
    }
}