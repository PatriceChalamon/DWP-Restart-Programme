/**
 * @description Police Emergency Check Component
 * Displays emergency warning and Yes/No buttons
 * If Yes → Shows call 999 warning and closes chat
 * If No → Sends "No" message to continue with reporting
 */
import { LightningElement, api } from 'lwc';

export default class PoliceEmergencyCheck extends LightningElement {
    @api value; // Not used but required for Agentforce components
    
    showEmergencyWarning = false;
    showInitialCheck = true;
    
    /**
     * Handle Yes button click - This IS an emergency
     */
    handleYes() {
        console.log('Police Emergency Check: User clicked YES - is emergency');
        this.showInitialCheck = false;
        this.showEmergencyWarning = true;
        
        // Send message to agent that this is an emergency
        this.sendMessage('Yes - This is an emergency');
    }
    
    /**
     * Handle No button click - This is NOT an emergency
     */
    handleNo() {
        console.log('Police Emergency Check: User clicked NO - not emergency');
        
        // Send message to agent to continue with reporting
        this.sendMessage('No');
    }
    
    /**
     * Send message to Agentforce
     */
    sendMessage(message) {
        console.log('=== Police Emergency Check: sendMessage called ===');
        console.log('Message:', message);
        
        try {
            if (typeof embeddedservice_configuration !== 'undefined' &&
                embeddedservice_configuration.util &&
                embeddedservice_configuration.util.sendTextMessage) {
                
                console.log('Calling sendTextMessage...');
                embeddedservice_configuration.util.sendTextMessage(message)
                    .then(() => {
                        console.log('Police Emergency Check: Successfully sent message:', message);
                    })
                    .catch((error) => {
                        console.error('Police Emergency Check: Error sending message:', error);
                    });
            } else {
                console.log('Police Emergency Check: embeddedservice_configuration not available');
            }
        } catch (error) {
            console.error('Police Emergency Check: Error in sendMessage:', error);
        }
    }
}