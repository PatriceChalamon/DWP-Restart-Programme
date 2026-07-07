import { LightningElement, wire, api } from 'lwc';
import { NavigationMixin } from 'lightning/navigation'; 
import getCasesForAccount from '@salesforce/apex/CaseListController.getCasesForAccount';

export default class CaseList extends NavigationMixin(LightningElement) {
    @api recordId = '001J600000LQA9EIAX'; 
    
    cases;
    error;

    // New properties for the counter
    totalCount = 0;
    completedCount = 0;

    @wire(getCasesForAccount, { accountId: '$recordId' })
    wiredCases({ error, data }) {
        if (data) {
            // 1. Calculate counts
            this.totalCount = data.length;
            // We assume 'Closed' status means the case is completed
            this.completedCount = data.filter(record => record.Status === 'Closed').length;

            // 2. Map data for display
            this.cases = data.map(record => {
                const contactName = record.Contact ? record.Contact.Name : 'N/A';
                return {
                    ...record,
                    ContactName: contactName,
                    FormattedDate: this.formatDateTime(record.CreatedDate),
                    StatusClass: this.getStatusClass(record.Status)
                };
            });
            this.error = undefined;
        } else if (error) {
            this.error = error;
            this.cases = undefined;
            this.totalCount = 0;
            this.completedCount = 0;
        }
    }
    
    navigateToCaseDetail(event) {
        event.preventDefault();
        const caseId = event.currentTarget.dataset.id;

        this[NavigationMixin.Navigate]({
            type: 'comm__namedPage',
            attributes: {
                name: 'caseDetails__c' 
            },
            state: {
                caseId: caseId
            }
        });
    }

    formatDateTime(isoString) {
        const options = {
            hour: 'numeric', minute: 'numeric', day: 'numeric', month: 'short', hour12: true
        };
        const date = new Date(isoString);
        return new Intl.DateTimeFormat('en-GB', options).format(date).replace(' at', ' on').replace(/(\d{1,2}:\d{2})\s(am|pm)/, '$1$2');
    }

    getStatusClass(status) {
        const baseClass = 'govuk-tag';
        switch (status) {
            case 'New': case 'Working': return `${baseClass} govuk-tag--yellow`;
            case 'Escalated': return `${baseClass} govuk-tag--red`;
            case 'Closed': return `${baseClass} govuk-tag--green`;
            default: return `${baseClass} govuk-tag--grey`;
        }
    }
}