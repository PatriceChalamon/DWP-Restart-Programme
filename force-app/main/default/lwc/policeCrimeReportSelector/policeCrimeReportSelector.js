/**
 * @description Police Crime Report Selector Component
 * Displays selectable incident types and sub-categories in pill button format
 * Supports single and multiple selection modes
 * Receives data from Flow via Lightning Type
 */
import { LightningElement, api, track } from 'lwc';

export default class PoliceCrimeReportSelector extends LightningElement {
    @api value; // Receives PoliceCrimeReportOptions object from Lightning Type
    
    @track title = '';
    @track mode = 'single'; // 'single' or 'multiple'
    @track items = [];
    @track selectedItems = new Set();
    @track errorMessage = '';
    
    /**
     * Lifecycle hook - parses JSON data from Flow
     */
    connectedCallback() {
        console.log('=== Police Crime Report Selector: Component Loaded ===');
        console.log('this.value:', this.value);
        console.log('this.value type:', typeof this.value);
        
        try {
            if (this.value) {
                console.log('Value exists, checking for crimeReportOptionsJSON...');
                console.log('this.value.crimeReportOptionsJSON:', this.value.crimeReportOptionsJSON);
                
                if (this.value.crimeReportOptionsJSON) {
                    console.log('JSON string found:', this.value.crimeReportOptionsJSON);
                    console.log('JSON string length:', this.value.crimeReportOptionsJSON.length);
                    
                    const data = JSON.parse(this.value.crimeReportOptionsJSON);
                    console.log('Successfully parsed JSON:', data);
                    console.log('Data mode:', data.mode);
                    console.log('Data title:', data.title);
                    console.log('Data items:', data.items);
                    
                    // Handle test modes
                    if (data.mode === 'test-single') {
                        this.title = 'What type of incident are you reporting?';
                        this.mode = 'single';
                        this.items = ['Crime', 'Domestic abuse', 'Road traffic incident', 'Antisocial behaviour'];
                        console.log('Police Crime Report Selector: Loaded test-single mode');
                    } else if (data.mode === 'test-multiple') {
                        this.title = 'Select all that apply';
                        this.mode = 'multiple';
                        this.items = ['Witnessed incident', 'Have evidence', 'Know suspect', 'Need victim support'];
                        console.log('Police Crime Report Selector: Loaded test-multiple mode');
                    } else {
                        // Normal mode - use provided data
                        this.title = data.title || '';
                        this.mode = data.mode || 'single';
                        this.items = data.items || [];
                        
                        console.log('Normal mode - Set values:');
                        console.log('  title:', this.title);
                        console.log('  mode:', this.mode);
                        console.log('  items:', this.items);
                        console.log('  items length:', this.items.length);
                        
                        if (!Array.isArray(this.items) || this.items.length === 0) {
                            this.errorMessage = 'No incident types provided';
                            console.error('Police Crime Report Selector: No items in data');
                        } else {
                            console.log(`Police Crime Report Selector: Loaded ${this.mode} mode with ${this.items.length} items`);
                        }
                    }
                } else {
                    this.errorMessage = 'No data provided - crimeReportOptionsJSON is missing';
                    console.error('Police Crime Report Selector: crimeReportOptionsJSON property not found on value object');
                    console.log('Available properties on value:', Object.keys(this.value));
                }
            } else {
                this.errorMessage = 'No data provided - value is null/undefined';
                console.error('Police Crime Report Selector: No value provided (null or undefined)');
            }
        } catch (error) {
            console.error('Police Crime Report Selector error parsing data:', error.message);
            console.error('Error stack:', error.stack);
            console.error('Error object:', error);
            this.errorMessage = 'Error loading incident types: ' + error.message;
        }
        
        console.log('=== End of connectedCallback ===');
        console.log('Final state - title:', this.title);
        console.log('Final state - items:', this.items);
        console.log('Final state - errorMessage:', this.errorMessage);
    }
    
    /**
     * Get items with selection state for rendering
     */
    get itemsWithState() {
        return this.items.map((item, index) => ({
            key: `crime-item-${index}`,
            label: item,
            isSelected: this.selectedItems.has(item),
            buttonClass: this.selectedItems.has(item) ? 'pill-button selected' : 'pill-button'
        }));
    }
    
    /**
     * Check if we have items to display
     */
    get hasItems() {
        return this.items.length > 0;
    }
    
    /**
     * Check if we're in multiple mode
     */
    get isMultipleMode() {
        return this.mode === 'multiple';
    }
    
    /**
     * Check if submit button should be shown (multiple mode + selections)
     */
    get showSubmitButton() {
        return this.isMultipleMode && this.selectedItems.size > 0;
    }
    
    /**
     * Handle item button click
     */
    handleItemClick(event) {
        console.log('Police Crime Report: Button clicked');
        console.log('Event target:', event.target);
        console.log('Dataset:', event.target.dataset);
        
        const label = event.target.dataset.label;
        console.log('Selected:', label);
        console.log('Mode:', this.mode);
        
        if (this.mode === 'single') {
            // Single mode: send message immediately
            console.log('Sending crime report selection:', label);
            this.sendMessage(label);
        } else {
            // Multiple mode: toggle selection
            if (this.selectedItems.has(label)) {
                this.selectedItems.delete(label);
            } else {
                this.selectedItems.add(label);
            }
            // Force re-render
            this.selectedItems = new Set(this.selectedItems);
        }
    }
    
    /**
     * Handle submit button click (multiple mode)
     */
    handleSubmit() {
        if (this.selectedItems.size > 0) {
            const message = Array.from(this.selectedItems).join(', ');
            this.sendMessage(message);
        }
    }
    
    /**
     * Send message to Agentforce
     */
    sendMessage(message) {
        console.log('=== Police Crime Report: sendMessage called ===');
        console.log('Message:', message);
        console.log('typeof embeddedservice_configuration:', typeof embeddedservice_configuration);
        
        try {
            // Check if embeddedservice_configuration is available
            if (typeof embeddedservice_configuration !== 'undefined') {
                console.log('embeddedservice_configuration exists');
                console.log('embeddedservice_configuration.util:', embeddedservice_configuration.util);
                
                if (embeddedservice_configuration.util) {
                    console.log('util exists');
                    console.log('sendTextMessage:', embeddedservice_configuration.util.sendTextMessage);
                    
                    if (embeddedservice_configuration.util.sendTextMessage) {
                        console.log('Calling sendTextMessage...');
                        embeddedservice_configuration.util.sendTextMessage(message)
                            .then(() => {
                                console.log('Police Crime Report Selector: Successfully sent message:', message);
                            })
                            .catch((error) => {
                                console.error('Police Crime Report Selector: Error sending message:', error);
                            });
                    } else {
                        console.warn('sendTextMessage not found on util');
                    }
                } else {
                    console.warn('util not found on embeddedservice_configuration');
                }
            } else {
                console.log('Police Crime Report Selector: embeddedservice_configuration not available. Message would be:', message);
            }
        } catch (error) {
            console.error('Police Crime Report Selector: Error in sendMessage:', error);
            console.error('Error stack:', error.stack);
        }
    }
}