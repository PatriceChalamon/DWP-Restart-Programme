import { LightningElement, api } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';

export default class BusinessTaxAccount extends NavigationMixin(LightningElement) {
  @api accountName = 'Andy Peterson';
  @api vrn = ' QQ123456C'; // VAT Registration Number

  /** * INVOCABLE PROPERTIES
   * These will appear in the Experience Builder Property Panel 
   */
  @api taskPageApiName = 'Tasks__c'; 
  @api supportCasePageApiName = 'supportcase__c';
  @api caseListPageApiName = 'caseList__c';
  @api businessDetailsPageApiName = 'businessDetails__c';
  @api newRegistrationPageApiName = 'newRegistration__c';
  @api updateContactsPageApiName = 'hmrcregister__c';

  // Format VRN nicely (add space after GB if present)
  get formattedVrn() {
    return (this.vrn || '').replace(/^(GB)(\d+)/, '$1 $2');
  }

  // NEW: Navigate to the configurable Tasks page
  navigateToTasks(event) {
    event.preventDefault();
    this[NavigationMixin.Navigate]({
      type: 'comm__namedPage',
      attributes: {
        name: this.taskPageApiName
      }
    });
  }

  // Navigate to standard new support case page
  openSupportCase() {
    this[NavigationMixin.Navigate]({
      type: 'comm__namedPage',
      attributes: {
        name: this.supportCasePageApiName
      }
    });
  }

  // Navigate to the case list page
  navigateToCaseList(event) {
    event.preventDefault();
    this[NavigationMixin.Navigate]({
      type: 'comm__namedPage',
      attributes: {
        name: this.caseListPageApiName
      }
    });
  }

  // Navigate to the business details page
  navigateToBusinessDetails(event) {
    event.preventDefault();
    this[NavigationMixin.Navigate]({
      type: 'comm__namedPage',
      attributes: {
        name: this.businessDetailsPageApiName
      }
    });
  }

  // Navigate to the new registration page
  navigateToNewRegistration(event) {
    event.preventDefault();
    this[NavigationMixin.Navigate]({
      type: 'comm__namedPage',
      attributes: {
        name: this.newRegistrationPageApiName
      }
    });
  }

  // Navigate to the update contacts page
  navigateToUpdateContacts(event) {
    event.preventDefault();
    this[NavigationMixin.Navigate]({
      type: 'comm__namedPage',
      attributes: {
        name: this.updateContactsPageApiName
      }
    });
  }
}