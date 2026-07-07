import { LightningElement } from 'lwc';
import translateText from '@salesforce/apex/AwsTranslationService.translateText';

export default class DemoTranslator extends LightningElement {
    translatedText = '';
    isLoading = false;

    handleClick() {
        this.isLoading = true;
        // Calls the Apex method which has the hardcoded text
        translateText()
            .then(result => {
                this.translatedText = result;
                this.isLoading = false;
            })
            .catch(error => {
                console.error('Error:', error);
                this.translatedText = 'Error occurred. Check console.';
                this.isLoading = false;
            });
    }
}