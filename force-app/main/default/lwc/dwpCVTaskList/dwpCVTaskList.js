import { LightningElement, api } from 'lwc';
import { FlowNavigationNextEvent } from 'lightning/flowSupport';

export default class DwpCVTaskList extends LightningElement {
    @api availableActions = [];

    @api contactDone    = false;
    @api workDone       = false;
    @api profileDone    = false;
    @api educationDone  = false;
    @api customDone     = false;
    @api checkDone      = false;
    @api downloadDone   = false;

    @api selectedValue;

    get contactStatus()   { return this.contactDone   ? 'Completed' : 'Not started'; }
    get contactTagClass() { return this.contactDone   ? 'govuk-tag govuk-tag--green' : 'govuk-tag govuk-tag--grey'; }

    get workStatus()      { return this.workDone      ? 'Completed' : 'Not started'; }
    get workTagClass()    { return this.workDone      ? 'govuk-tag govuk-tag--green' : 'govuk-tag govuk-tag--grey'; }

    get profileStatus()   { return this.profileDone   ? 'Completed' : 'Not started'; }
    get profileTagClass() { return this.profileDone   ? 'govuk-tag govuk-tag--green' : 'govuk-tag govuk-tag--grey'; }

    get educationStatus()   { return this.educationDone  ? 'Completed' : 'Not started'; }
    get educationTagClass() { return this.educationDone  ? 'govuk-tag govuk-tag--green' : 'govuk-tag govuk-tag--grey'; }

    get customStatus()    { return this.customDone    ? 'Completed' : 'Not started'; }
    get customTagClass()  { return this.customDone    ? 'govuk-tag govuk-tag--green' : 'govuk-tag govuk-tag--grey'; }

    get checkEnabled()    { return this.contactDone && this.workDone; }
    get checkStatus()     { return this.checkEnabled  ? (this.checkDone ? 'Completed' : 'Not started') : 'Cannot start yet'; }
    get checkTagClass()   { return this.checkDone     ? 'govuk-tag govuk-tag--green' : 'govuk-tag govuk-tag--grey'; }

    get downloadEnabled() { return this.checkDone; }
    get downloadStatus()  { return this.downloadDone ? 'Completed' : (this.downloadEnabled ? 'Not started' : 'Cannot start yet'); }
    get downloadTagClass(){ return this.downloadDone ? 'govuk-tag govuk-tag--green' : 'govuk-tag govuk-tag--grey'; }

    navigate(section) {
        this.selectedValue = section;
        if (this.availableActions.find(a => a === 'NEXT')) {
            this.dispatchEvent(new FlowNavigationNextEvent());
        }
    }

    handleContactClick(e)  { e.preventDefault(); this.navigate('CONTACT'); }
    handleWorkClick(e)     { e.preventDefault(); this.navigate('WORK'); }
    handleProfileClick(e)  { e.preventDefault(); this.navigate('PROFILE'); }
    handleEduClick(e)      { e.preventDefault(); this.navigate('EDUCATION'); }
    handleCustomClick(e)   { e.preventDefault(); this.navigate('CUSTOM'); }
    handleCheckClick(e)    { e.preventDefault(); if (this.checkEnabled)    this.navigate('CHECK'); }
    handleDownloadClick(e) { e.preventDefault(); if (this.downloadEnabled) this.navigate('DOWNLOAD'); }
}
