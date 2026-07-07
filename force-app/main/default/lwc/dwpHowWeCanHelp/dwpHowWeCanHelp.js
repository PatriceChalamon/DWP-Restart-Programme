import { LightningElement, api } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';

export default class DwpHowWeCanHelp extends NavigationMixin(LightningElement) {
    @api sectionTitle = 'How we can help:';

    @api link1Label   = 'Explore with AI work assistant';
    @api link1PageApiName = 'Ask_Agentforce__c';

    @api link2Label   = 'Build a CV';
    @api link2PageApiName = 'Build_a_CV__c';

    @api link3Label   = 'Find a job';
    @api link3PageApiName = 'Find_a_Job__c';

    @api link4Label   = '';
    @api link4PageApiName = '';

    get showLink1() { return !!this.link1Label; }
    get showLink2() { return !!this.link2Label; }
    get showLink3() { return !!this.link3Label; }
    get showLink4() { return !!this.link4Label; }

    _navigate(pageApiName) {
        if (!pageApiName) return;
        this[NavigationMixin.Navigate]({
            type: 'comm__namedPage',
            attributes: { name: pageApiName }
        });
    }

    handleLink1() { this._navigate(this.link1PageApiName); }
    handleLink2() { this._navigate(this.link2PageApiName); }
    handleLink3() { this._navigate(this.link3PageApiName); }
    handleLink4() { this._navigate(this.link4PageApiName); }
}
