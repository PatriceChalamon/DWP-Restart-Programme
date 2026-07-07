import { LightningElement, api } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';

export default class DwpGiveFeedback extends NavigationMixin(LightningElement) {
    @api sectionTitle = 'Give us feedback';
    @api sectionBody  = 'This is a new service. Your feedback will help us improve it.';
    @api buttonLabel  = 'Give feedback';
    @api pageApiName  = 'feedback__c';

    handleNavigate() {
        this[NavigationMixin.Navigate]({
            type: 'comm__namedPage',
            attributes: { name: this.pageApiName }
        });
    }
}
