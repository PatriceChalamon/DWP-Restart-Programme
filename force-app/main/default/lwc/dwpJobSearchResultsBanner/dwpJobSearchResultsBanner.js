import { LightningElement, api, wire } from 'lwc';
import { CurrentPageReference, NavigationMixin } from 'lightning/navigation';

export default class DwpJobSearchResultsBanner extends NavigationMixin(LightningElement) {
    @api resultsPageApiName = 'Job_Results__c';

    role = '';
    location = '';

    // Read URL state params on load to pre-fill the inputs
    @wire(CurrentPageReference)
    handlePageRef(pageRef) {
        if (pageRef && pageRef.state) {
            this.role     = pageRef.state.role     || '';
            this.location = pageRef.state.location || '';
        }
    }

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
        // Update URL state — triggers CurrentPageReference on results layout component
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
