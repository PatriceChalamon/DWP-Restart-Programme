import { LightningElement, api } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';

export default class BobbiROI extends NavigationMixin(LightningElement) {
    @api backPageUrl = '/features';
    @api nextPageUrl = '/contact';

    handleBackPage() {
        this[NavigationMixin.Navigate]({
            type: 'standard__webPage',
            attributes: {
                url: this.backPageUrl
            }
        });
    }

    handleNextPage() {
        this[NavigationMixin.Navigate]({
            type: 'standard__webPage',
            attributes: {
                url: this.nextPageUrl
            }
        });
    }
}