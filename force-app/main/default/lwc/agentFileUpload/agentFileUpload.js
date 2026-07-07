import { LightningElement, api } from 'lwc';

export default class AgentFileUpload extends LightningElement {
    @api value; // Receives the FileUploadOutput object

    locked = false;

    get recordId() {
        // Safe navigation to get the string field
        return this.value?.targetRecordId;
    }

    handleUploadFinished(event) {
        // Get the list of uploaded files
        const uploadedFiles = event.detail.files;
        
        // Optional: specific logic to notify the user
        // Note: Standard toast events may not always display in the Agent conversation window
        console.log('No. of files uploaded : ' + uploadedFiles.length);
        
        // Send hardcoded message to chat
        console.log('sendMessage called');
        try {
            if (typeof embeddedservice_configuration !== 'undefined' && 
                embeddedservice_configuration.util && 
                embeddedservice_configuration.util.sendTextMessage) {
                console.log('embeddedservice_configuration.util exists');
                embeddedservice_configuration.util.sendTextMessage('The file has been successfully uploaded')
                    .then(() => {
                        console.log('Successfully sent message: I got your file');
                    })
                    .catch((error) => {
                        console.error('Error sending message: I got your file', error);
                    });
            } else {
                console.log('embeddedservice_configuration not available (likely in builder/preview mode)');
            }
        } catch (error) {
            console.error('Error in sendMessage: I got your file', error);
        } finally {
            this.locked = true;
        }
    }
}