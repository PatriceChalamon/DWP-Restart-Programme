import { LightningElement, api } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';
import searchImg from '@salesforce/resourceUrl/search';

export default class DwpJobSearchHomeHero extends NavigationMixin(LightningElement) {
    @api pageTitle = 'Find a job';
    @api resultsPageApiName = 'Job_Results__c';

    role = '';
    location = '';
    searchImg = searchImg;

    handleRoleChange(event) {
        this.role = event.target.value;
    }

    handleLocationChange(event) {
        this.location = event.target.value;
    }

    handleKeyDown(event) {
        if (event.key === 'Enter') {
            this.handleSearch();
        }
    }

    handleSearch() {
        this[NavigationMixin.Navigate]({
            type: 'comm__namedPage',
            attributes: { name: this.resultsPageApiName },
            state: {
                role: this.role,
                location: this.location
            }
        });
    }
}
