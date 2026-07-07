import { LightningElement, api, track } from 'lwc';
import getResourceCandidates from '@salesforce/apex/IHTResourcePickerController.getResourceCandidates';

const DATE_FORMAT = { weekday: 'short', day: 'numeric', month: 'short' };
const TIME_FORMAT = { hour: '2-digit', minute: '2-digit', hour12: false };

export default class IhtResourcePicker extends LightningElement {
    @api workTypeGroupId;
    @api territoryId;
    @api startTime;
    @api endTime;
    @api accountId;
    @api schedulingPolicyId;

    @track isLoading = false;
    @track errorMessage = null;
    @track candidates = [];
    @track selectedResourceId = null;

    connectedCallback() {
        if (this.workTypeGroupId && this.territoryId && this.startTime && this.endTime) {
            this.loadCandidates();
        }
    }

    @api
    refresh() {
        this.loadCandidates();
    }

    get hasError()     { return !this.isLoading && !!this.errorMessage; }
    get hasResources() { return !this.isLoading && !this.errorMessage && this.candidates.length > 0; }
    get isEmpty()      { return !this.isLoading && !this.errorMessage && this.candidates.length === 0; }
    get isConfirmDisabled() { return !this.selectedResourceId; }

    loadCandidates() {
        this.isLoading = true;
        this.errorMessage = null;
        this.candidates = [];

        getResourceCandidates({
            workTypeGroupId:    this.workTypeGroupId,
            territoryId:        this.territoryId,
            startTime:          this.startTime,
            endTime:            this.endTime,
            accountId:          this.accountId,
            schedulingPolicyId: this.schedulingPolicyId ?? null
        })
        .then(results => {
            this.candidates = results.map(r => this.decorateCandidate(r));
        })
        .catch(error => {
            this.errorMessage = error?.body?.message ?? 'An unexpected error occurred. Please try again.';
        })
        .finally(() => {
            this.isLoading = false;
        });
    }

    decorateCandidate(r) {
        const isSelected = r.resourceId === this.selectedResourceId;
        const nameParts  = (r.name ?? '').trim().split(/\s+/);
        const initials   = nameParts.length >= 2
            ? (nameParts[0][0] + nameParts[nameParts.length - 1][0]).toUpperCase()
            : (r.name ?? '??').substring(0, 2).toUpperCase();

        const availabilitySummary = this.buildAvailabilitySummary(r.availableWindows);

        return {
            resourceId:          r.resourceId,
            name:                r.name,
            role:                r.role ?? null,
            photoUrl:            r.photoUrl ?? null,
            initials,
            availabilitySummary,
            inputId:             `resource-${r.resourceId}`,
            isSelected
        };
    }

    buildAvailabilitySummary(windows) {
        if (!windows || windows.length === 0) return null;

        const days = new Set();
        windows.forEach(w => {
            const d = new Date(w.startTime);
            days.add(d.toLocaleDateString('en-GB', DATE_FORMAT));
        });

        const first = new Date(windows[0].startTime);
        const last  = new Date(windows[windows.length - 1].endTime);
        const dayList = Array.from(days).slice(0, 3).join(', ') + (days.size > 3 ? ` +${days.size - 3} more` : '');

        return `Available ${dayList} · ${first.toLocaleTimeString('en-GB', TIME_FORMAT)}–${last.toLocaleTimeString('en-GB', TIME_FORMAT)}`;
    }

    handleResourceChange(event) {
        this.selectedResourceId = event.target.value;
        this.candidates = this.candidates.map(c => this.decorateCandidate(c));
    }

    handleConfirm() {
        if (!this.selectedResourceId) return;

        const chosen = this.candidates.find(c => c.resourceId === this.selectedResourceId);

        this.dispatchEvent(new CustomEvent('resourceselect', {
            detail:   { resourceId: this.selectedResourceId, resourceName: chosen?.name ?? '' },
            bubbles:  true,
            composed: true
        }));
    }
}
