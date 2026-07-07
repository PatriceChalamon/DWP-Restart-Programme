import { LightningElement, api, wire } from 'lwc';
import getAssessmentOverview from '@salesforce/apex/AssessmentOverviewController.getAssessmentOverview';

export default class ParAssessmentOverview extends LightningElement {
    @api assessmentId;
    
    overview;
    isLoading = true;
    hasError = false;

    @wire(getAssessmentOverview, { assessmentId: '$assessmentId' })
    wiredOverview({ data, error }) {
        this.isLoading = false;
        if (data) {
            this.overview = data;
            this.hasError = false;
        } else if (error) {
            this.hasError = true;
            console.error('Error loading assessment overview:', error);
        }
    }

    get hasData() {
        return this.overview && !this.isLoading && !this.hasError;
    }

    get overallScoreFormatted() {
        return this.overview ? this.overview.overallComplianceScore.toFixed(2) : '0.00';
    }

    get progressPercentage() {
        if (!this.overview || this.overview.totalQuestions === 0) {
            return 0;
        }
        return Math.round((this.overview.completedResponses / this.overview.totalQuestions) * 100);
    }

    get progressVariant() {
        const progress = this.progressPercentage;
        if (progress >= 75) return 'success';
        if (progress >= 50) return 'base';
        if (progress >= 25) return 'warning';
        return 'error';
    }

    navigateToQuestionnaire() {
        // Fire event to parent (dashboard modal) to navigate
        const navigateEvent = new CustomEvent('navigate', {
            detail: {
                assessmentId: this.assessmentId
            }
        });
        this.dispatchEvent(navigateEvent);
    }
}