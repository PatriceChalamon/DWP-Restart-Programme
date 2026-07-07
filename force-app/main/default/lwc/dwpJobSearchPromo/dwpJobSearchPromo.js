import { LightningElement, api } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';
import jobsearchImg from '@salesforce/resourceUrl/jobsearch';

export default class DwpJobSearchPromo extends NavigationMixin(LightningElement) {

    @api heading    = 'Boost your job search';
    @api bodyText   = 'Get tailored support, advice and resources to help you find the right role and stand out to employers.';
    @api linkLabel  = 'Explore job help';
    @api pageApiName = 'job_help';

    jobsearchImg = jobsearchImg;

    handleExplore() {
        this[NavigationMixin.Navigate]({
            type: 'comm__namedPage',
            attributes: { name: this.pageApiName }
        });
    }
}
