import { LightningElement, api, wire } from 'lwc';
import { getRecord, getFieldValue } from 'lightning/uiRecordApi';

const FIELDS = [
    'Task.Subject',
    'Task.Description',
    'Task.Priority',
    'Task.Status',
    'Task.Type',
    'Task.ActivityDate',
    'Task.CompletedDateTime',
];

const LOCALE       = 'en-GB';
const DATE_FMT     = { day: '2-digit', month: 'long', year: 'numeric' };
const DATETIME_FMT = { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' };
const EMPTY        = '—';

export default class TaskDetailGds extends LightningElement {
    @api recordId;

    _wireError;
    _wireData;

    @wire(getRecord, { recordId: '$recordId', fields: FIELDS })
    wiredTask({ error, data }) {
        this._wireError = error;
        this._wireData  = data;
    }

    get isLoading() {
        return !this._wireData && !this._wireError;
    }

    get hasError() {
        return !!this._wireError;
    }

    get errorMessage() {
        if (!this._wireError) return '';
        const body = this._wireError.body;
        if (Array.isArray(body)) return body.map(e => e.message).join(', ');
        return body?.message ?? 'An unexpected error occurred.';
    }

    get task() {
        if (!this._wireData) return null;
        const d = this._wireData;

        const activityDate = getFieldValue(d, 'Task.ActivityDate');
        const completedDt  = getFieldValue(d, 'Task.CompletedDateTime');

        return {
            Subject:    getFieldValue(d, 'Task.Subject') || EMPTY,
            Description: getFieldValue(d, 'Task.Description') || EMPTY,
            Priority:   getFieldValue(d, 'Task.Priority') || EMPTY,
            Status:     getFieldValue(d, 'Task.Status')   || EMPTY,
            Type:       getFieldValue(d, 'Task.Type')     || EMPTY,
            ActivityDate_formatted: activityDate
                ? new Date(activityDate).toLocaleDateString(LOCALE, DATE_FMT)
                : EMPTY,
            CompletedDateTime_formatted: completedDt
                ? new Date(completedDt).toLocaleString(LOCALE, DATETIME_FMT)
                : EMPTY,
        };
    }

    get statusTagClass() {
        const status = (this.task?.Status ?? '').toLowerCase();
        if (status === 'completed')               return 'govuk-tag govuk-tag--green';
        if (status === 'in progress')             return 'govuk-tag govuk-tag--blue';
        if (status === 'waiting on someone else') return 'govuk-tag govuk-tag--yellow';
        if (status === 'deferred')                return 'govuk-tag govuk-tag--grey';
        return 'govuk-tag govuk-tag--grey';
    }

    get priorityTagClass() {
        const priority = (this.task?.Priority ?? '').toLowerCase();
        if (priority === 'high')   return 'govuk-tag govuk-tag--red';
        if (priority === 'normal') return 'govuk-tag govuk-tag--blue';
        if (priority === 'low')    return 'govuk-tag govuk-tag--grey';
        return 'govuk-tag govuk-tag--grey';
    }
}
