/**
 * @description ASA Item Selector Component
 * Displays selectable items in pill button format
 * Supports single and multiple selection modes
 * Receives data from Flow via Lightning Type
 */
import { LightningElement, api, track } from 'lwc';

export default class AsaItemSelector extends LightningElement {
    @api value; // Receives AsaItemSelectorData object from Lightning Type
    
    @track title = '';
    @track mode = 'single'; // 'single' or 'multiple'
    @track items = [];
    @track selectedItems = new Set();
    @track errorMessage = '';
    
    /**
     * Lifecycle hook - parses JSON data from Flow
     */
    connectedCallback() {
        try {
            if (this.value && this.value.itemSelectorJSON) {
                const data = JSON.parse(this.value.itemSelectorJSON);
                
                // Handle test modes
                if (data.mode === 'test-single') {
                    this.title = 'This is a test-single';
                    this.mode = 'single';
                    this.items = ['Option 1', 'Op 2', 'Here is a much longer option 3'];
                    console.log('ASA Item Selector: Loaded test-single mode');
                } else if (data.mode === 'test-multiple') {
                    this.title = 'This is a test-multiple';
                    this.mode = 'multiple';
                    this.items = ['Option 1', 'Op 2', 'Here is a much longer option 3'];
                    console.log('ASA Item Selector: Loaded test-multiple mode');
                } else {
                    // Normal mode - use provided data
                    this.title = data.title || '';
                    this.mode = data.mode || 'single';
                    this.items = data.items || [];
                    
                    if (!Array.isArray(this.items) || this.items.length === 0) {
                        this.errorMessage = 'No items provided';
                        console.log('ASA Item Selector: No items in data');
                    } else {
                        console.log(`ASA Item Selector: Loaded ${this.mode} mode with ${this.items.length} items`);
                    }
                }
            } else {
                this.errorMessage = 'No data provided';
                console.log('ASA Item Selector: No value provided');
            }
        } catch (error) {
            console.error('ASA Item Selector error parsing data:', error.message);
            this.errorMessage = 'Error loading items';
        }
    }
    
    /**
     * Get items with selection state for rendering
     */
    get itemsWithState() {
        return this.items.map((item, index) => ({
            key: `item-${index}`,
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
        console.log('Button clicked!');
        console.log('Event target:', event.target);
        console.log('Dataset:', event.target.dataset);
        
        const label = event.target.dataset.label;
        console.log('Label:', label);
        console.log('Mode:', this.mode);
        
        if (this.mode === 'single') {
            // Single mode: send message immediately
            console.log('Calling sendMessage with:', label);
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
        console.log('=== sendMessage called ===');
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
                                console.log('ASA Item Selector: Successfully sent message:', message);
                            })
                            .catch((error) => {
                                console.error('ASA Item Selector: Error sending message:', error);
                            });
                    } else {
                        console.warn('sendTextMessage not found on util');
                    }
                } else {
                    console.warn('util not found on embeddedservice_configuration');
                }
            } else {
                console.log('ASA Item Selector: embeddedservice_configuration not available. Message would be:', message);
            }
        } catch (error) {
            console.error('ASA Item Selector: Error in sendMessage:', error);
            console.error('Error stack:', error.stack);
        }
    }
}