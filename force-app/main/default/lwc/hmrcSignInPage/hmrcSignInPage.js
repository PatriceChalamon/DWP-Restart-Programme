import { LightningElement } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';

export default class HmrcSignInPage extends NavigationMixin(LightningElement) {

    // Handler for the "Sign in" button
    handleSignIn() {
        // Navigate to the 'signin__c' Named Page as requested
        this[NavigationMixin.Navigate]({
            type: 'comm__namedPage',
            attributes: {
                name: 'signin__c'
            }
        });
    }

    // Handler for the "Set up an account" button/link
    // Assuming 'hmrcregister__c' is the target page for setting up a business account.
    handleSetUpAccount() {
        this[NavigationMixin.Navigate]({
            type: 'comm__namedPage',
            attributes: {
                name: 'hmrcregister__c' 
            }
        });
    }
}