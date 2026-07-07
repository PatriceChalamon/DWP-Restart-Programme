import { LightningElement, api } from 'lwc';
import jobsawareImg from '@salesforce/resourceUrl/Jobsaware';

export default class DwpProtectingWorkerRights extends LightningElement {

    @api heading   = 'Protecting worker rights';
    @api bodyText  = 'We provide free help and advice to workers who may have suffered from scams, mis-treatment or unfair working practices.';
    @api linkLabel = 'Explore Jobs Aware';
    @api linkUrl   = 'https://www.jobsaware.co.uk';
    @api logoImg   = '';
    @api logoAlt   = 'Jobs Aware';

    jobsawareImg = jobsawareImg;
}
