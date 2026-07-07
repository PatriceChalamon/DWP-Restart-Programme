import { LightningElement, api } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';
import tile1Img from '@salesforce/resourceUrl/Tile1';
import tile2Img from '@salesforce/resourceUrl/Tile2';
import tile3Img from '@salesforce/resourceUrl/Tile3';
import tile4Img from '@salesforce/resourceUrl/Tile4';

export default class DwpStartingPointTiles extends NavigationMixin(LightningElement) {
    tile1Img = tile1Img;
    tile2Img = tile2Img;
    tile3Img = tile3Img;
    tile4Img = tile4Img;

    @api sectionTitle = 'Not sure where to start?';
    @api sectionSubtitle = 'Try one of these options';

    // Tile 1
    @api tile1Title = "I've applied for so many jobs, I'm not getting anywhere.";
    @api tile1BulletPoint1 = 'plan your next steps';
    @api tile1BulletPoint2 = 'stay motivated';
    @api tile1BulletPoint3 = 'feel more confident';
    @api tile1PageApiName = 'applied_for_jobs__c';

    // Tile 2
    @api tile2Title = "I'm in a rut. I want a change but I don't know how.";
    @api tile2BulletPoint1 = 'explore different roles';
    @api tile2BulletPoint2 = 'identify your skills';
    @api tile2BulletPoint3 = 'build a strong CV';
    @api tile2PageApiName = 'in_a_rut__c';

    // Tile 3
    @api tile3Title = 'I look at plenty of jobs but I rarely apply.';
    @api tile3BulletPoint1 = 'remain positive';
    @api tile3BulletPoint2 = 'overcome setbacks';
    @api tile3BulletPoint3 = 'find training courses';
    @api tile3PageApiName = 'rarely_apply__c';

    // Tile 4
    @api tile4Title = 'How do I stand out from other applicants?';
    @api tile4BulletPoint1 = 'prepare for interviews';
    @api tile4BulletPoint2 = 'refine job applications';
    @api tile4BulletPoint3 = 'communicate your skillset';
    @api tile4PageApiName = 'stand_out__c';

    get tile1AriaLabel() { return `Explore: ${this.tile1Title}`; }
    get tile2AriaLabel() { return `Explore: ${this.tile2Title}`; }
    get tile3AriaLabel() { return `Explore: ${this.tile3Title}`; }
    get tile4AriaLabel() { return `Explore: ${this.tile4Title}`; }

    handleTile1Navigate() {
        this[NavigationMixin.Navigate]({ type: 'comm__namedPage', attributes: { name: this.tile1PageApiName } });
    }
    handleTile2Navigate() {
        this[NavigationMixin.Navigate]({ type: 'comm__namedPage', attributes: { name: this.tile2PageApiName } });
    }
    handleTile3Navigate() {
        this[NavigationMixin.Navigate]({ type: 'comm__namedPage', attributes: { name: this.tile3PageApiName } });
    }
    handleTile4Navigate() {
        this[NavigationMixin.Navigate]({ type: 'comm__namedPage', attributes: { name: this.tile4PageApiName } });
    }
}
