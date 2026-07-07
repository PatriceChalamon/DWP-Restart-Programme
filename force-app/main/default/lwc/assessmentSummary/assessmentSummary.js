import { LightningElement, api, wire } from 'lwc';
import { getRecord, getFieldValue } from 'lightning/uiRecordApi';

// Import fields from your schema
import TOTAL_Q from '@salesforce/schema/Accreditation_Assessment__c.Total_Questions__c';
import COMP_R from '@salesforce/schema/Accreditation_Assessment__c.Completed_Responses__c';
import FULLY_C from '@salesforce/schema/Accreditation_Assessment__c.Fully_Compliant_Count__c';
import PART_C from '@salesforce/schema/Accreditation_Assessment__c.Partially_Compliant_Count__c';
import NON_C from '@salesforce/schema/Accreditation_Assessment__c.Non_Compliant_Count__c';
import CRIT_I from '@salesforce/schema/Accreditation_Assessment__c.Critical_Issues_Count__c';
import SCORE from '@salesforce/schema/Accreditation_Assessment__c.Overall_Compliance_Score__c';

const FIELDS = [TOTAL_Q, COMP_R, FULLY_C, PART_C, NON_C, CRIT_I, SCORE];

export default class AssessmentSummary extends LightningElement {
    @api recordId;

    @wire(getRecord, { recordId: '$recordId', fields: FIELDS })
    assessment;

    get totalQuestions() { return getFieldValue(this.assessment.data, TOTAL_Q) || 0; }
    get completedResponses() { return getFieldValue(this.assessment.data, COMP_R) || 0; }
    get fullyCompliant() { return getFieldValue(this.assessment.data, FULLY_C) || 0; }
    get partiallyCompliant() { return getFieldValue(this.assessment.data, PART_C) || 0; }
    get nonCompliant() { return getFieldValue(this.assessment.data, NON_C) || 0; }
    get criticalIssues() { return getFieldValue(this.assessment.data, CRIT_I) || 0; }
    
    get overallScore() { 
        // Handles converting decimal (0.85) to percentage (85.00) if needed
        const score = getFieldValue(this.assessment.data, SCORE) || 0;
        return (score * 100).toFixed(2);
    }
}