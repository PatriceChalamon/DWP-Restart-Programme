import { LightningElement } from 'lwc';

export default class ThamesValleyFooter extends LightningElement {
    
    handleLinkClick(event) {
        event.preventDefault();
        const linkType = event.currentTarget.dataset.link;
        
        console.log('Footer link clicked:', linkType);
        
        // Fire custom event for parent component to handle navigation
        this.dispatchEvent(new CustomEvent('footerlinkclick', {
            detail: { 
                linkType: linkType,
                linkText: event.currentTarget.textContent
            },
            bubbles: true,
            composed: true
        }));
        
        // Add your navigation logic here
        // Example navigation patterns:
        /*
        if (linkType === 'contact-us') {
            this[NavigationMixin.Navigate]({
                type: 'standard__webPage',
                attributes: {
                    url: '/contact-us'
                }
            });
        }
        */
        
        // Or use community page navigation:
        /*
        this[NavigationMixin.Navigate]({
            type: 'comm__namedPage',
            attributes: {
                name: linkType
            }
        });
        */
    }
}