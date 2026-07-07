import { LightningElement, api, wire } from 'lwc';
import getTasks from '@salesforce/apex/GovTaskListController.getTasks';

export default class GovTaskList extends LightningElement {

    @api recordId = '001J900000Q9QL3IAN';

    tasks;
    error;
    completedCount = 0;
    totalCount = 0;

    @wire(getTasks, { accountId: '$recordId' })
    wiredTasks({ error, data }) {
        if (data) {
            this.tasks = data.map((t, index) => {
                const status = t.Status || 'Not Started';
                return {
                    id: t.Id || `task-${index}`,
                    subject: t.Subject || 'Untitled Task',
                    description: t.Description || null,
                    statusLabel: this._getStatusLabel(status),
                    tagClass: `govuk-tag ${this._getTagColour(status)}`
                };
            });
            this.totalCount = this.tasks.length;
            this.completedCount = this.tasks.filter(t => t.statusLabel === 'COMPLETED').length;
            this.error = undefined;
        } else if (error) {
            this.error = error;
            this.tasks = undefined;
        }
    }

    _getStatusLabel(status) {
        const labels = {
            'Not Started':             'NOT STARTED',
            'In Progress':             'IN PROGRESS',
            'Waiting on someone else': 'WAITING',
            'Deferred':                'DEFERRED',
            'Completed':               'COMPLETED'
        };
        return labels[status] || status.toUpperCase();
    }

    _getTagColour(status) {
        const colours = {
            'Not Started':             'govuk-tag--grey',
            'In Progress':             'govuk-tag--blue',
            'Waiting on someone else': 'govuk-tag--yellow',
            'Deferred':                'govuk-tag--orange',
            'Completed':               'govuk-tag--green'
        };
        return colours[status] || 'govuk-tag--grey';
    }

    get hasError() {
        return !!this.error;
    }

    get errorMessage() {
        return this.error?.body?.message || 'There was an error loading the task data.';
    }
}