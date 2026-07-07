import { LightningElement, api } from 'lwc';
import heroImg from '@salesforce/resourceUrl/Workthatworksforyou';

export default class DwpHeroBanner extends LightningElement {
    heroImg = heroImg;

    @api title    = 'Get work that works for you';
    @api subtitle = 'Build skills, gain experience and find opportunities today.';
}
