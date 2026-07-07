import { LightningElement, api } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';

export default class BobbiHero extends NavigationMixin(LightningElement) {
    @api chatPageUrl = '/agent-bobbi';

    handleStartChat() {
        this[NavigationMixin.Navigate]({
            type: 'standard__webPage',
            attributes: {
                url: this.chatPageUrl
            }
        });
    }
}