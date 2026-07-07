import { LightningElement, api, track, wire } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { refreshApex } from '@salesforce/apex';
import getAssessmentResponses from '@salesforce/apex/AssessmentQuestionnaireController.getAssessmentResponses';
import getAssessmentHeader from '@salesforce/apex/AssessmentQuestionnaireController.getAssessmentHeader';
import saveAssessmentResponse from '@salesforce/apex/AssessmentQuestionnaireController.saveAssessmentResponse';
import markNotApplicable from '@salesforce/apex/AssessmentQuestionnaireController.markNotApplicable';
import updateResponseStatus from '@salesforce/apex/AssessmentQuestionnaireController.updateResponseStatus';
import generateEvidence from '@salesforce/apex/AssessmentQuestionnaireController.generateEvidence';
import generateAssessorComments from '@salesforce/apex/AssessmentQuestionnaireController.generateAssessorComments';
import saveAssessorReview from '@salesforce/apex/AssessmentQuestionnaireController.saveAssessorReview';

export default class ParAssessmentQuestionnaire extends LightningElement {
    @api recordId;
    @track activeTab = 'identify';
    @track statusFilter = 'all';
    @track priorityFilter = '';
    @track expandedControlId = null;
    @track assessorExpandedControlId = null;
    @track accordionOpenIds = [];
    @track generatingControlIds = []; // Track AI generation for Evidence
    @track generatingAssessorControlIds = []; // Track AI generation for Assessor Comments
    @track controls = [];
    @track headerData = {};
    
    wiredResponsesResult;
    wiredHeaderResult;

    @wire(getAssessmentHeader, { assessmentId: '$recordId' })
    wiredHeader(result) {
        this.wiredHeaderResult = result;
        if (result.data) {
            this.headerData = result.data;
        } else if (result.error) {
            this.showToast('Error Loading Header', result.error.body.message, 'error');
        }
    }

    @wire(getAssessmentResponses, { assessmentId: '$recordId' })
    wiredResponses(result) {
        this.wiredResponsesResult = result;
        if (result.data) {
            this.controls = result.data;
        } else if (result.error) {
            this.showToast('Error Loading Responses', result.error.body.message, 'error');
        }
    }

    // Response Status Options
    statusOptions = [
        { label: 'Not Started', value: 'Not Started' },
        { label: 'In Progress', value: 'In Progress' },
        { label: 'Evidence Submitted', value: 'Evidence Submitted' },
        { label: 'Under Review', value: 'Under Review' },
        { label: 'Completed', value: 'Completed' },
        { label: 'Flagged for Escalation', value: 'Flagged for Escalation' },
        { label: 'Not Required', value: 'Not Required' }
    ];

    complianceRatingOptions = [
        { label: 'Fully Compliant', value: 'Fully Compliant' },
        { label: 'Partially Compliant', value: 'Partially Compliant' },
        { label: 'Non-Compliant', value: 'Non-Compliant' },
        { label: 'Not Applicable', value: 'Not Applicable' },
        { label: 'Insufficient Evidence', value: 'Insufficient Evidence' }
    ];

    priorityOptions = [
        { label: 'All Priorities', value: '' },
        { label: 'P1 - Critical', value: 'P1' },
        { label: 'P2 - High', value: 'P2' },
        { label: 'P3 - Medium', value: 'P3' },
        { label: 'P4 - Low', value: 'P4' }
    ];

    // Header Data
    get applicationName() {
        return this.headerData.applicationName || '';
    }

    get dataClassification() {
        return this.headerData.dataClassification || '';
    }

    get totalCount() {
        return this.headerData.totalControls || 0;
    }

    get completedCount() {
        return this.headerData.completedControls || 0;
    }

    get compliancePercentage() {
        return this.headerData.compliancePercentage || 0;
    }

    // Filter Controls by NIST Function
    getControlsByFunction(functionName) {
        let filtered = this.controls.filter(c => c.nistFunction === functionName);
        
        // Apply status filter
        if (this.statusFilter !== 'all') {
            filtered = filtered.filter(c => c.status === this.statusFilter);
        }
        
        // Apply priority filter
        if (this.priorityFilter) {
            filtered = filtered.filter(c => c.priority === this.priorityFilter);
        }
        
        return filtered.map(control => ({
            ...control,
            isExpanded: control.id === this.expandedControlId,
            isAssessorExpanded: control.id === this.assessorExpandedControlId,
            isAccordionOpen: this.accordionOpenIds.includes(control.id),
            isGenerating: this.generatingControlIds.includes(control.id),
            isGeneratingAssessor: this.generatingAssessorControlIds.includes(control.id),
            accordionIcon: this.accordionOpenIds.includes(control.id) 
                ? 'utility:chevrondown' 
                : 'utility:chevronright',
            priorityClass: this.getPriorityClass(control.priority),
            statusBadgeClass: this.getStatusBadgeClass(control.status),
            showNAJustification: control.complianceRating === 'Not Applicable'
        }));
    }

    get identifyControls() {
        return this.getControlsByFunction('Identify');
    }

    get protectControls() {
        return this.getControlsByFunction('Protect');
    }

    get detectControls() {
        return this.getControlsByFunction('Detect');
    }

    get respondControls() {
        return this.getControlsByFunction('Respond');
    }

    get recoverControls() {
        return this.getControlsByFunction('Recover');
    }

    get governControls() {
        return this.getControlsByFunction('Govern');
    }

    // Has Controls Getters
    get hasIdentifyControls() {
        return this.identifyControls.length > 0;
    }

    get hasProtectControls() {
        return this.protectControls.length > 0;
    }

    get hasDetectControls() {
        return this.detectControls.length > 0;
    }

    get hasRespondControls() {
        return this.respondControls.length > 0;
    }

    get hasRecoverControls() {
        return this.recoverControls.length > 0;
    }

    get hasGovernControls() {
        return this.governControls.length > 0;
    }

    // Function Progress Getters
    getFunctionProgress(functionName) {
        const functionControls = this.controls.filter(c => c.nistFunction === functionName);
        const completed = functionControls.filter(c => c.status === 'Completed').length;
        return { completed, total: functionControls.length };
    }

    get identifyCompleted() {
        return this.getFunctionProgress('Identify').completed;
    }

    get identifyTotal() {
        return this.getFunctionProgress('Identify').total;
    }

    get protectCompleted() {
        return this.getFunctionProgress('Protect').completed;
    }

    get protectTotal() {
        return this.getFunctionProgress('Protect').total;
    }

    get detectCompleted() {
        return this.getFunctionProgress('Detect').completed;
    }

    get detectTotal() {
        return this.getFunctionProgress('Detect').total;
    }

    get respondCompleted() {
        return this.getFunctionProgress('Respond').completed;
    }

    get respondTotal() {
        return this.getFunctionProgress('Respond').total;
    }

    get recoverCompleted() {
        return this.getFunctionProgress('Recover').completed;
    }

    get recoverTotal() {
        return this.getFunctionProgress('Recover').total;
    }

    get governCompleted() {
        return this.getFunctionProgress('Govern').completed;
    }

    get governTotal() {
        return this.getFunctionProgress('Govern').total;
    }

    // Filter Button Variants
    get allFilterVariant() {
        return this.statusFilter === 'all' ? 'brand' : 'neutral';
    }

    get notStartedFilterVariant() {
        return this.statusFilter === 'Not Started' ? 'brand' : 'neutral';
    }

    get inProgressFilterVariant() {
        return this.statusFilter === 'In Progress' ? 'brand' : 'neutral';
    }

    get evidenceSubmittedFilterVariant() {
        return this.statusFilter === 'Evidence Submitted' ? 'brand' : 'neutral';
    }

    get underReviewFilterVariant() {
        return this.statusFilter === 'Under Review' ? 'brand' : 'neutral';
    }

    get completedFilterVariant() {
        return this.statusFilter === 'Completed' ? 'brand' : 'neutral';
    }

    // Helper Functions
    getPriorityClass(priority) {
        const priorityMap = {
            'P1': 'priority-badge priority-p1',
            'P2': 'priority-badge priority-p2',
            'P3': 'priority-badge priority-p3',
            'P4': 'priority-badge priority-p4'
        };
        return priorityMap[priority] || 'priority-badge';
    }

    getStatusBadgeClass(status) {
        const statusMap = {
            'Not Started': 'status-badge-not-started',
            'In Progress': 'status-badge-in-progress',
            'Evidence Submitted': 'status-badge-evidence-submitted',
            'Under Review': 'status-badge-under-review',
            'Completed': 'status-badge-completed',
            'Flagged for Escalation': 'status-badge-escalation',
            'Not Required': 'status-badge-not-required'
        };
        return statusMap[status] || '';
    }

    // Event Handlers
    handleTabChange(event) {
        this.activeTab = event.target.value;
    }

    handleStatusFilter(event) {
        this.statusFilter = event.currentTarget.dataset.filter;
    }

    handlePriorityFilter(event) {
        this.priorityFilter = event.detail.value;
    }

    handleToggleAccordion(event) {
        const controlId = event.currentTarget.dataset.id;
        
        if (this.accordionOpenIds.includes(controlId)) {
            this.accordionOpenIds = this.accordionOpenIds.filter(id => id !== controlId);
        } else {
            this.accordionOpenIds = [...this.accordionOpenIds, controlId];
        }
    }

    handleStatusChange(event) {
        const controlId = event.currentTarget.dataset.id;
        const newStatus = event.detail.value;
        
        updateResponseStatus({ responseId: controlId, status: newStatus })
            .then(() => {
                this.showToast('Status Updated', 'Response status has been updated', 'success');
                return refreshApex(this.wiredResponsesResult);
            })
            .then(() => {
                return refreshApex(this.wiredHeaderResult);
            })
            .catch(error => {
                this.showToast('Error', error.body.message, 'error');
            });
    }

    handleExpandControl(event) {
        const controlId = event.currentTarget.dataset.id;
        this.expandedControlId = controlId;
    }

    handleCancelEdit() {
        this.expandedControlId = null;
    }

    handleFieldChange(event) {
        const controlId = event.currentTarget.dataset.id;
        const field = event.currentTarget.dataset.field;
        const value = event.detail.value;
        
        this.controls = this.controls.map(control => {
            if (control.id === controlId) {
                return { ...control, [field]: value };
            }
            return control;
        });
    }

    handleSaveControl(event) {
        const controlId = event.currentTarget.dataset.id;
        const control = this.controls.find(c => c.id === controlId);
        
        if (!control) return;

        saveAssessmentResponse({
            responseId: control.id,
            evidence: control.evidence,
            complianceRating: control.complianceRating,
            selfScore: control.selfScore,
            naJustification: control.naJustification
        })
        .then(() => {
            this.showToast('Saved', 'Assessment response saved successfully', 'success');
            this.expandedControlId = null;
            return refreshApex(this.wiredResponsesResult);
        })
        .then(() => {
            return refreshApex(this.wiredHeaderResult);
        })
        .catch(error => {
            this.showToast('Error', error.body.message, 'error');
        });
    }

    handleMarkNA(event) {
        const controlId = event.currentTarget.dataset.id;
        const control = this.controls.find(c => c.id === controlId);
        
        if (!control || !control.naJustification) {
            this.showToast('Error', 'Please provide a justification for marking this control as Not Applicable', 'error');
            return;
        }

        markNotApplicable({
            responseId: control.id,
            justification: control.naJustification
        })
        .then(() => {
            this.showToast('Marked N/A', 'Control marked as Not Applicable', 'success');
            this.expandedControlId = null;
            return refreshApex(this.wiredResponsesResult);
        })
        .then(() => {
            return refreshApex(this.wiredHeaderResult);
        })
        .catch(error => {
            this.showToast('Error', error.body.message, 'error');
        });
    }

    // AI Generation - User Evidence
    handleGenerateEvidence(event) {
        const controlId = event.currentTarget.dataset.id;
        
        // Add to generating list
        this.generatingControlIds = [...this.generatingControlIds, controlId];
        
        generateEvidence({ responseId: controlId })
            .then(generatedText => {
                // Update the control's evidence field
                this.controls = this.controls.map(control => {
                    if (control.id === controlId) {
                        return { ...control, evidence: generatedText };
                    }
                    return control;
                });
                
                // Remove from generating list
                this.generatingControlIds = this.generatingControlIds.filter(id => id !== controlId);
                this.showToast('Success', 'Evidence generated successfully', 'success');
            })
            .catch(error => {
                this.generatingControlIds = this.generatingControlIds.filter(id => id !== controlId);
                const errorMessage = error.body?.message || error.message || 'Failed to generate evidence';
                this.showToast('Error', errorMessage, 'error');
            });
    }

    // AI Generation - Assessor Comments
    handleGenerateAssessorComments(event) {
        const controlId = event.currentTarget.dataset.id;
        
        // Add to generating list
        this.generatingAssessorControlIds = [...this.generatingAssessorControlIds, controlId];
        
        generateAssessorComments({ responseId: controlId })
            .then(generatedText => {
                // Update the control's assessorComments field
                this.controls = this.controls.map(control => {
                    if (control.id === controlId) {
                        return { ...control, assessorComments: generatedText };
                    }
                    return control;
                });
                
                // Remove from generating list
                this.generatingAssessorControlIds = this.generatingAssessorControlIds.filter(id => id !== controlId);
                this.showToast('Success', 'Assessor comments generated successfully', 'success');
            })
            .catch(error => {
                this.generatingAssessorControlIds = this.generatingAssessorControlIds.filter(id => id !== controlId);
                const errorMessage = error.body?.message || error.message || 'Failed to generate assessor comments';
                this.showToast('Error', errorMessage, 'error');
            });
    }

    // Assessor Section Handlers
    handleToggleAssessor(event) {
        const controlId = event.currentTarget.dataset.id;
        
        if (this.assessorExpandedControlId === controlId) {
            this.assessorExpandedControlId = null;
        } else {
            this.assessorExpandedControlId = controlId;
        }
    }

    handleAssessorFieldChange(event) {
        const controlId = event.currentTarget.dataset.id;
        const field = event.currentTarget.dataset.field;
        const value = event.detail.value;
        
        this.controls = this.controls.map(control => {
            if (control.id === controlId) {
                return { ...control, [field]: value };
            }
            return control;
        });
    }

    handleSaveAssessor(event) {
        const controlId = event.currentTarget.dataset.id;
        const control = this.controls.find(c => c.id === controlId);
        
        if (!control) return;

        saveAssessorReview({
            responseId: control.id,
            assessorScore: control.assessorScore,
            assessorComments: control.assessorComments
        })
        .then(() => {
            this.showToast('Saved', 'Assessor review saved successfully', 'success');
            this.assessorExpandedControlId = null;
            return refreshApex(this.wiredResponsesResult);
        })
        .then(() => {
            return refreshApex(this.wiredHeaderResult);
        })
        .catch(error => {
            this.showToast('Error', error.body.message, 'error');
        });
    }

    handleCancelAssessor() {
        this.assessorExpandedControlId = null;
    }

    showToast(title, message, variant) {
        const evt = new ShowToastEvent({
            title: title,
            message: message,
            variant: variant
        });
        this.dispatchEvent(evt);
    }
}