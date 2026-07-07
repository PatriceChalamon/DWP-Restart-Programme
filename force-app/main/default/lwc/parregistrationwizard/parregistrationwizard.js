import { LightningElement, api, track } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

export default class ParRegistrationWizard extends LightningElement {
    @api isOpen = false;
    @track currentStep = 1;
    @track formData = {
        applicationName: '',
        applicationType: '',
        applicationVersion: '',
        applicationDescription: '',
        deploymentType: '',
        dataClassification: '',
        numberOfUsers: '',
        primaryUseCase: '',
        businessOwner: '',
        technicalLead: '',
        siro: '',
        iao: '',
        targetLevel: '',
        targetDate: '',
        accreditationReason: '',
        hasPhysicalInfra: false,
        isCloudOnly: false,
        hasIntegrations: false,
        hasSensitiveData: false,
        confirmAccurate: false
    };

    // Picklist Options
    applicationTypeOptions = [
        { label: 'Case Management', value: 'Case Management' },
        { label: 'Intelligence System', value: 'Intelligence System' },
        { label: 'Command & Control', value: 'Command & Control' },
        { label: 'Custody Management', value: 'Custody Management' },
        { label: 'Digital Evidence', value: 'Digital Evidence' },
        { label: 'Mobile Application', value: 'Mobile Application' },
        { label: 'Analytics Platform', value: 'Analytics Platform' },
        { label: 'Records Management', value: 'Records Management' },
        { label: 'Other', value: 'Other' }
    ];

    deploymentTypeOptions = [
        { label: 'Cloud', value: 'Cloud' },
        { label: 'On-Premise', value: 'On-Premise' },
        { label: 'Hybrid', value: 'Hybrid' },
        { label: 'SaaS', value: 'SaaS' }
    ];

    dataClassificationOptions = [
        { label: 'OFFICIAL', value: 'OFFICIAL' },
        { label: 'OFFICIAL-SENSITIVE', value: 'OFFICIAL-SENSITIVE' },
        { label: 'SECRET', value: 'SECRET' }
    ];

    accreditationLevelOptions = [
        { label: 'Bronze', value: 'Bronze' },
        { label: 'Silver', value: 'Silver' },
        { label: 'Gold', value: 'Gold' }
    ];

    // Step Configuration
    get steps() {
        return [
            {
                number: 1,
                label: 'Details',
                isComplete: this.currentStep > 1,
                isCurrent: this.currentStep === 1,
                className: this.getStepClassName(1)
            },
            {
                number: 2,
                label: 'Technical',
                isComplete: this.currentStep > 2,
                isCurrent: this.currentStep === 2,
                className: this.getStepClassName(2)
            },
            {
                number: 3,
                label: 'Ownership',
                isComplete: this.currentStep > 3,
                isCurrent: this.currentStep === 3,
                className: this.getStepClassName(3)
            },
            {
                number: 4,
                label: 'Target',
                isComplete: this.currentStep > 4,
                isCurrent: this.currentStep === 4,
                className: this.getStepClassName(4)
            },
            {
                number: 5,
                label: 'Scoping',
                isComplete: this.currentStep > 5,
                isCurrent: this.currentStep === 5,
                className: this.getStepClassName(5)
            },
            {
                number: 6,
                label: 'Review',
                isComplete: this.currentStep > 6,
                isCurrent: this.currentStep === 6,
                className: this.getStepClassName(6)
            }
        ];
    }

    getStepClassName(stepNumber) {
        let className = 'step-item';
        if (stepNumber < this.currentStep) className += ' complete';
        if (stepNumber === this.currentStep) className += ' active';
        return className;
    }

    // Step Visibility
    get isStep1() { return this.currentStep === 1; }
    get isStep2() { return this.currentStep === 2; }
    get isStep3() { return this.currentStep === 3; }
    get isStep4() { return this.currentStep === 4; }
    get isStep5() { return this.currentStep === 5; }
    get isStep6() { return this.currentStep === 6; }

    // Estimated Controls Calculation
    get estimatedControls() {
        let estimate = 124; // Start with all controls

        // Reduce based on scoping answers
        if (this.formData.isCloudOnly) {
            estimate -= 25; // Skip physical infrastructure controls
        }
        if (!this.formData.hasPhysicalInfra) {
            estimate -= 15; // Skip physical security controls
        }
        if (this.formData.dataClassification === 'OFFICIAL') {
            estimate -= 20; // Lower classification needs fewer controls
        }
        if (!this.formData.hasIntegrations) {
            estimate -= 10; // Skip integration security controls
        }

        return Math.max(estimate, 50); // Minimum 50 controls
    }

    get submitDisabled() {
        return !this.formData.confirmAccurate;
    }

    // Event Handlers
    handleFieldChange(event) {
        const field = event.currentTarget.dataset.field;
        const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
        this.formData[field] = value;
    }

    handleNext() {
        if (this.validateCurrentStep()) {
            this.currentStep++;
        }
    }

    handlePrevious() {
        if (this.currentStep > 1) {
            this.currentStep--;
        }
    }

    handleClose() {
        // Dispatch close event to parent
        this.dispatchEvent(new CustomEvent('close'));
        this.resetForm();
    }

    handleBackdropClick(event) {
        // Close if clicking backdrop (not modal content)
        if (event.target.classList.contains('modal-backdrop')) {
            this.handleClose();
        }
    }

    handleModalClick(event) {
        // Prevent click from bubbling to backdrop
        event.stopPropagation();
    }

    handleSaveDraft() {
        // TODO: Implement save draft functionality
        this.showToast('Draft Saved', 'Your progress has been saved', 'success');
    }

    handleSubmit() {
        if (!this.formData.confirmAccurate) {
            this.showToast('Confirmation Required', 'Please confirm the information is accurate', 'warning');
            return;
        }

        // TODO: Create Salesforce records
        // - PAR_Application__c
        // - Accreditation_Assessment__c  
        // - Assessment_Response__c (124 records)

        this.showToast('Success!', 'Application registered successfully', 'success');
        
        // Dispatch success event to parent with application data
        this.dispatchEvent(new CustomEvent('success', {
            detail: {
                applicationData: this.formData
            }
        }));

        this.handleClose();
    }

    validateCurrentStep() {
        let isValid = true;
        let message = '';

        switch(this.currentStep) {
            case 1:
                if (!this.formData.applicationName || !this.formData.applicationType || !this.formData.applicationDescription) {
                    message = 'Please complete all required fields';
                    isValid = false;
                }
                break;
            case 2:
                if (!this.formData.deploymentType || !this.formData.dataClassification || !this.formData.numberOfUsers) {
                    message = 'Please complete all required fields';
                    isValid = false;
                }
                break;
            case 4:
                if (!this.formData.targetLevel || !this.formData.targetDate) {
                    message = 'Please complete all required fields';
                    isValid = false;
                }
                break;
        }

        if (!isValid) {
            this.showToast('Required Fields Missing', message, 'error');
        }

        return isValid;
    }

    resetForm() {
        this.currentStep = 1;
        this.formData = {
            applicationName: '',
            applicationType: '',
            applicationVersion: '',
            applicationDescription: '',
            deploymentType: '',
            dataClassification: '',
            numberOfUsers: '',
            primaryUseCase: '',
            businessOwner: '',
            technicalLead: '',
            siro: '',
            iao: '',
            targetLevel: '',
            targetDate: '',
            accreditationReason: '',
            hasPhysicalInfra: false,
            isCloudOnly: false,
            hasIntegrations: false,
            hasSensitiveData: false,
            confirmAccurate: false
        };
    }

    showToast(title, message, variant) {
        this.dispatchEvent(new ShowToastEvent({
            title: title,
            message: message,
            variant: variant
        }));
    }
}