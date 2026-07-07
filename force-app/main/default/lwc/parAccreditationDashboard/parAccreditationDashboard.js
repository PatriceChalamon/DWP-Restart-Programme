import { LightningElement, track } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

export default class ParAccreditationDashboard extends NavigationMixin(LightningElement) {
    @track currentFilter = 'all';
    @track showRegistrationWizard = false;
    @track showAssessmentModal = false;
    @track showQuestionnaireModal = false;
    @track selectedAssessmentId = null;
    
    demoApplications = [
        {
            id: '001',
            assessmentId: 'a2vKB000000xF3dYAE', // Assessment record ID for navigation
            appNumber: 'APP-00245',
            name: 'Thames Valley Intelligence Management System',
            description: 'Core intelligence management system for managing intelligence reports, sources, and operations.',
            type: 'Intelligence System',
            parStatus: 'PAR Registered',
            dataClassification: 'OFFICIAL-SENSITIVE',
            accreditationLevel: 'Gold',
            compliancePercentage: 94,
            fullyCompliant: 112,
            partiallyCompliant: 10,
            nonCompliant: 2,
            assessmentName: 'Annual NIST CSF 2.0 Assessment 2025',
            leadAssessor: 'Sarah Mitchell',
            targetDate: '28 March 2025',
            lastUpdated: '2 hours ago',
            outstandingActions: 2
        },
        {
            id: '002',
            appNumber: 'APP-00198',
            name: 'Niche RMS - Records Management',
            description: 'Force-wide records management system handling crime reports and case management.',
            type: 'Case Management',
            parStatus: 'Under Review',
            dataClassification: 'OFFICIAL-SENSITIVE',
            accreditationLevel: 'Silver',
            compliancePercentage: 87,
            fullyCompliant: 98,
            partiallyCompliant: 18,
            nonCompliant: 8,
            assessmentName: 'Re-accreditation Assessment 2025',
            leadAssessor: 'David Chen',
            targetDate: '15 April 2025',
            lastUpdated: '1 day ago',
            outstandingActions: 8
        },
        {
            id: '003',
            appNumber: 'APP-00312',
            name: 'Digital Evidence Management Platform',
            description: 'Cloud-based platform for secure storage and management of digital evidence.',
            type: 'Digital Evidence',
            parStatus: 'PAR Registered',
            dataClassification: 'OFFICIAL-SENSITIVE',
            accreditationLevel: 'Gold',
            compliancePercentage: 96,
            fullyCompliant: 118,
            partiallyCompliant: 5,
            nonCompliant: 1,
            assessmentName: 'Initial Accreditation 2024',
            leadAssessor: 'Emma Thompson',
            targetDate: '10 May 2025',
            lastUpdated: '5 days ago',
            outstandingActions: 1
        },
        {
            id: '004',
            appNumber: 'APP-00089',
            name: 'Command & Control System',
            description: 'Critical incident command system for managing major incidents.',
            type: 'Command & Control',
            parStatus: 'PAR Registered',
            dataClassification: 'OFFICIAL',
            accreditationLevel: 'Bronze',
            compliancePercentage: 78,
            fullyCompliant: 85,
            partiallyCompliant: 25,
            nonCompliant: 14,
            assessmentName: 'Annual Review 2025',
            leadAssessor: 'James Wilson',
            targetDate: '22 June 2025',
            lastUpdated: '3 days ago',
            outstandingActions: 14
        },
        {
            id: '005',
            appNumber: 'APP-00401',
            name: 'Custody Management System',
            description: 'Integrated custody suite management including detention monitoring.',
            type: 'Custody Management',
            parStatus: 'Registration In Progress',
            dataClassification: 'OFFICIAL-SENSITIVE',
            accreditationLevel: 'None',
            compliancePercentage: 65,
            fullyCompliant: 72,
            partiallyCompliant: 28,
            nonCompliant: 24,
            assessmentName: 'Initial Assessment 2025',
            leadAssessor: 'Rachel Green',
            targetDate: '5 July 2025',
            lastUpdated: '1 week ago',
            outstandingActions: 24
        },
        {
            id: '006',
            appNumber: 'APP-00276',
            name: 'Analytics & Business Intelligence Platform',
            description: 'Force-wide analytics platform providing operational intelligence and dashboards.',
            type: 'Analytics Platform',
            parStatus: 'PAR Registered',
            dataClassification: 'OFFICIAL',
            accreditationLevel: 'Silver',
            compliancePercentage: 91,
            fullyCompliant: 105,
            partiallyCompliant: 14,
            nonCompliant: 5,
            assessmentName: 'Annual NIST Assessment 2025',
            leadAssessor: 'Michael Brown',
            targetDate: '18 August 2025',
            lastUpdated: '12 hours ago',
            outstandingActions: 5
        }
    ];

    get totalApplications() {
        return this.demoApplications.length;
    }

    get compliantApplications() {
        return this.demoApplications.filter(app => 
            app.accreditationLevel === 'Gold' || 
            app.accreditationLevel === 'Silver' || 
            app.accreditationLevel === 'Bronze'
        ).length;
    }

    get inProgressApplications() {
        return this.demoApplications.filter(app => 
            app.parStatus === 'Under Review' || 
            app.parStatus === 'Registration In Progress'
        ).length;
    }

    get outstandingActions() {
        return this.demoApplications.reduce((sum, app) => sum + app.outstandingActions, 0);
    }

    get filteredApplications() {
        let apps = this.demoApplications;

        if (this.currentFilter === 'active') {
            apps = apps.filter(app => app.parStatus === 'PAR Registered');
        } else if (this.currentFilter === 'pending') {
            apps = apps.filter(app => 
                app.parStatus === 'Under Review' || 
                app.parStatus === 'Registration In Progress'
            );
        } else if (this.currentFilter === 'critical') {
            apps = apps.filter(app => app.outstandingActions >= 10);
        }

        return apps.map(app => ({
            ...app,
            hasActions: app.outstandingActions > 0,
            levelClass: app.accreditationLevel === 'Gold' ? 'badge-gold' : 
                       app.accreditationLevel === 'Silver' ? 'badge-silver' : 
                       app.accreditationLevel === 'Bronze' ? 'badge-bronze' : '',
            progressVariant: app.compliancePercentage >= 90 ? 'success' :
                           app.compliancePercentage >= 75 ? 'base' :
                           app.compliancePercentage >= 60 ? 'warning' : 'error'
        }));
    }

    get hasApplications() {
        return this.filteredApplications.length > 0;
    }

    get activeCount() {
        return this.demoApplications.filter(app => app.parStatus === 'PAR Registered').length;
    }

    get pendingCount() {
        return this.demoApplications.filter(app => 
            app.parStatus === 'Under Review' || app.parStatus === 'Registration In Progress'
        ).length;
    }

    get criticalCount() {
        return this.demoApplications.filter(app => app.outstandingActions >= 10).length;
    }

    get allTabClass() {
        return this.currentFilter === 'all' ? 'filter-tab active' : 'filter-tab';
    }

    get activeTabClass() {
        return this.currentFilter === 'active' ? 'filter-tab active' : 'filter-tab';
    }

    get pendingTabClass() {
        return this.currentFilter === 'pending' ? 'filter-tab active' : 'filter-tab';
    }

    get criticalTabClass() {
        return this.currentFilter === 'critical' ? 'filter-tab active' : 'filter-tab';
    }

    showAll() {
        this.currentFilter = 'all';
    }

    showActive() {
        this.currentFilter = 'active';
    }

    showPending() {
        this.currentFilter = 'pending';
    }

    showCritical() {
        this.currentFilter = 'critical';
    }

    handleNewApplication() {
        this.showRegistrationWizard = true;
    }

    handleWizardClose() {
        this.showRegistrationWizard = false;
    }

    handleRegistrationSuccess(event) {
        this.showRegistrationWizard = false;
        
        // Show success message
        const evt = new ShowToastEvent({
            title: 'Success!',
            message: 'Application registered successfully. Redirecting to assessment...',
            variant: 'success'
        });
        this.dispatchEvent(evt);

        // TODO: Refresh dashboard data
        // TODO: Navigate to new assessment record
        console.log('New application registered:', event.detail.applicationData);
    }

    handleViewDetails(event) {
        const appId = event.currentTarget.dataset.id;
        const app = this.demoApplications.find(a => a.id === appId);
        
        if (app && app.assessmentId) {
            // Open modal with assessment overview
            this.selectedAssessmentId = app.assessmentId;
            this.showAssessmentModal = true;
        } else {
            // Show toast if no assessment ID
            const evt = new ShowToastEvent({
                title: 'No Assessment',
                message: 'No assessment found for this application',
                variant: 'warning'
            });
            this.dispatchEvent(evt);
        }
    }

    handleCloseModal() {
        this.showAssessmentModal = false;
        this.selectedAssessmentId = null;
    }

    handleOverlayClick() {
        // Close modal when clicking overlay background
        this.handleCloseModal();
    }

    handleModalContentClick(event) {
        // Prevent modal from closing when clicking inside content
        event.stopPropagation();
    }

    handleOpenQuestionnaire(event) {
        const assessmentId = event.detail.assessmentId;
        
        // Close overview modal
        this.showAssessmentModal = false;
        
        // Open full-screen questionnaire
        this.showQuestionnaireModal = true;
        // selectedAssessmentId already set
    }

    handleCloseQuestionnaire() {
        // Close questionnaire and return to dashboard
        this.showQuestionnaireModal = false;
        this.selectedAssessmentId = null;
    }
}