import { LightningElement, api, wire } from 'lwc';
import { getRecord, getFieldValue } from 'lightning/uiRecordApi';

const FIELDS = [
    'Job_Vacancies__c.Job_title__c',
    'Job_Vacancies__c.Company_Name__r.Name',
    'Job_Vacancies__c.Postcode__c',
    'Job_Vacancies__c.Salary_Range__c',
    'Job_Vacancies__c.Working_Pattern__c',
    'Job_Vacancies__c.Contract_Type__c',
    'Job_Vacancies__c.Posting_Date__c',
    'Job_Vacancies__c.Is_Disability_Confident__c',
    'Job_Vacancies__c.Description__c',
    'Job_Vacancies__c.Status__c',
];

const LOCALE   = 'en-GB';
const DATE_FMT = { day: '2-digit', month: 'long', year: 'numeric' };
const EMPTY    = '—';

export default class JobVacancyDetailGds extends LightningElement {
    @api recordId;

    _wireError;
    _wireData;

    @wire(getRecord, { recordId: '$recordId', fields: FIELDS })
    wiredVacancy({ error, data }) {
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

    get vacancy() {
        if (!this._wireData) return null;
        const d = this._wireData;

        const postingDate        = getFieldValue(d, 'Job_Vacancies__c.Posting_Date__c');
        const isDisabilityConf   = getFieldValue(d, 'Job_Vacancies__c.Is_Disability_Confident__c');

        const salaryRaw = getFieldValue(d, 'Job_Vacancies__c.Salary_Range__c');
        const salaryFormatted = salaryRaw != null
            ? new Intl.NumberFormat(LOCALE, { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 }).format(salaryRaw)
            : 'Not specified';

        return {
            jobTitle:               getFieldValue(d, 'Job_Vacancies__c.Job_title__c')         || EMPTY,
            companyName:            getFieldValue(d, 'Job_Vacancies__c.Company_Name__r.Name') || EMPTY,
            postcode:               getFieldValue(d, 'Job_Vacancies__c.Postcode__c')           || EMPTY,
            salaryRange:            salaryFormatted,
            workingPattern:         getFieldValue(d, 'Job_Vacancies__c.Working_Pattern__c')    || EMPTY,
            contractType:           getFieldValue(d, 'Job_Vacancies__c.Contract_Type__c')      || EMPTY,
            description:            getFieldValue(d, 'Job_Vacancies__c.Description__c')        || EMPTY,
            status:                 getFieldValue(d, 'Job_Vacancies__c.Status__c')             || EMPTY,
            isDisabilityConfident:  isDisabilityConf === true,
            disabilityConfidentLabel: isDisabilityConf === true ? 'Yes' : 'No',
            postingDate_formatted:  postingDate
                ? new Date(postingDate).toLocaleDateString(LOCALE, DATE_FMT)
                : EMPTY,
        };
    }

    get statusTagClass() {
        const status = (this.vacancy?.status ?? '').toLowerCase();
        if (status === 'active')   return 'govuk-tag govuk-tag--green';
        if (status === 'pending')  return 'govuk-tag govuk-tag--yellow';
        if (status === 'closed')   return 'govuk-tag govuk-tag--grey';
        if (status === 'filled')   return 'govuk-tag govuk-tag--blue';
        return 'govuk-tag govuk-tag--grey';
    }
}
