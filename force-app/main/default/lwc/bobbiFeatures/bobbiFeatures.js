import { LightningElement, api } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';

export default class BobbiFeatures extends NavigationMixin(LightningElement) {
    @api backPageUrl = '/support';
    @api homePageUrl = '/';

    handleBackPage() {
        this[NavigationMixin.Navigate]({
            type: 'standard__webPage',
            attributes: {
                url: this.backPageUrl
            }
        });
    }

    handleBackHome() {
        this[NavigationMixin.Navigate]({
            type: 'standard__webPage',
            attributes: {
                url: this.homePageUrl
            }
        });
    }
}