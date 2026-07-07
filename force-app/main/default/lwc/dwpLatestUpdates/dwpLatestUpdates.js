import { LightningElement, api } from 'lwc';

export default class DwpLatestUpdates extends LightningElement {

    @api sectionTitle   = 'Latest updates';

    // Left article
    @api leftTitle      = 'Save your CVs ahead of the changeover';
    @api leftPara1      = 'We hope you\'re enjoying the new Find a job service.';
    @api leftPara2Before = 'To get the most out of your experience, make sure you\'ve downloaded any CVs saved in your ';
    @api leftLinkLabel  = 'old Find a Job account';
    @api leftLinkUrl    = 'https://findajob.dwp.gov.uk';
    @api leftPara2After  = '.';
    @api leftPara3      = 'When the service changeover is complete, CVs you saved on the old service won\'t be carried over.';

    // Right article
    @api rightTitle     = 'Check if you need a UK visa';
    @api rightPara1     = 'You may need a visa to work in the UK.';
    @api rightPara2     = 'Before you apply for jobs, please check if you have right to work in the UK.';
    @api rightPara3Before = 'You can do this by ';
    @api rightLinkLabel = 'checking if you need a UK visa';
    @api rightLinkUrl   = 'https://www.gov.uk/check-uk-visa';
    @api rightPara3After = '.';
}
