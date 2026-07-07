import { LightningElement, api, wire } from 'lwc';
import getControlContent from '@salesforce/apex/AssessmentResponseController.getControlContent';

export default class AssessmentControlDetails extends LightningElement {
    @api recordId;
    controlData;
    error;

    @wire(getControlContent, { responseId: '$recordId' })
    wiredContent({ error, data }) {
        if (data) {
            this.controlData = data;
            this.error = undefined;
        } else if (error) {
            this.error = error;
            this.controlData = undefined;
        }
    }
}