import { LightningElement, api } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';
import card1Img from '@salesforce/resourceUrl/Tile01';
import card2Img from '@salesforce/resourceUrl/Tile02';
import card3Img from '@salesforce/resourceUrl/Tile03';

export default class DwpThreeColumnCards extends NavigationMixin(LightningElement) {
    card1Img = card1Img;
    card2Img = card2Img;
    card3Img = card3Img;

    @api card1Title     = 'Chat your way forward';
    @api card1Body      = 'A quick chat with the AI work assistant can identify where you may need to improve. You\'ll get clear, personalised advice.';
    @api card1LinkLabel = 'Start chat';
    @api card1PageApiName = 'Ask_Agentforce__c';

    @api card2Title     = 'Plan your next steps';
    @api card2Body      = 'Stuck in an endless application loop? An action plan breaks everything down into small, practical steps.';
    @api card2LinkLabel = 'Create an action plan';
    @api card2PageApiName = 'Action_Plan__c';

    @api card3Title     = 'Get your CV noticed';
    @api card3Body      = 'Your CV needs to stand out from the crowd. The following guidance can help.';
    @api card3LinkLabel = 'Learn more';
    @api card3PageApiName = 'Build_a_CV__c';

    get card1AriaLabel() { return this.card1LinkLabel; }
    get card2AriaLabel() { return this.card2LinkLabel; }
    get card3AriaLabel() { return this.card3LinkLabel; }

    _navigate(pageApiName) {
        if (!pageApiName) return;
        this[NavigationMixin.Navigate]({
            type: 'comm__namedPage',
            attributes: { name: pageApiName }
        });
    }

    handleCard1() { this._navigate(this.card1PageApiName); }
    handleCard2() { this._navigate(this.card2PageApiName); }
    handleCard3() { this._navigate(this.card3PageApiName); }
}
