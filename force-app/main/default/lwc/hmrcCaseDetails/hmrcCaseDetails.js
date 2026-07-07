import { LightningElement, api, wire, track } from 'lwc';
import { getRecord, getFieldValue } from 'lightning/uiRecordApi';
import getTasks from '@salesforce/apex/GovTaskListController.getTasks';

const ACCOUNT_FIELDS = ['Account.Name'];

export default class GovTaskList extends LightningElement {

    @api recordId = '001Ws00005CRXCpIAP';

    @track tasks = [];
    @track hasLoaded = false;
    @track errorMessage = '';

    accountName = '';
    completedCount = 0;
    totalCount = 0;

    @wire(getRecord, { recordId: '$recordId', fields: ACCOUNT_FIELDS })
    wiredAccount({ error, data }) {
        if (data) {
            this.accountName = getFieldValue(data, 'Account.Name') || 'Applicant';
        } else if (error) {
            this.accountName = 'Applicant';
        }
    }

    @wire(getTasks, { accountId: '$recordId' })
    wiredTasks({ error, data }) {
        if (data) {
            this.tasks = data.map((t, index) => this._mapTask(t, index));
            this.totalCount = this.tasks.length;
            this.completedCount = this.tasks.filter(t => t.isCompleted).length;
            this.errorMessage = '';
            this.hasLoaded = true;
        } else if (error) {
            this.errorMessage = error.body ? error.body.message : 'Unable to load tasks.';
            this.hasLoaded = true;
        }
    }

    _mapTask(task, index) {
        const status = task.Status || 'Not Started';
        const isCompleted = status === 'Completed';
        return {
            id: task.Id || `task-${index}`,
            subject: task.Subject || 'Untitled Task',
            description: task.Description || null,
            status,
            isCompleted,
            statusLabel: this._getStatusLabel(status),
            tagClass: `govuk-tag ${this._getTagColour(status)}`
        };
    }

    _getStatusLabel(status) {
        const labels = {
            'Not Started':              'Not started',
            'In Progress':              'In progress',
            'Waiting on someone else':  'Waiting',
            'Deferred':                 'Deferred',
            'Completed':                'Completed'
        };
        return labels[status] || status;
    }

    _getTagColour(status) {
        const colours = {
            'Not Started':              'govuk-tag--grey',
            'In Progress':              'govuk-tag--blue',
            'Waiting on someone else':  'govuk-tag--yellow',
            'Deferred':                 'govuk-tag--orange'
        };
        return colours[status] || 'govuk-tag--grey';
    }

    get hasError() {
        return !!this.errorMessage;
    }
}