import { LightningElement, api } from 'lwc';

export default class TvpFooter extends LightningElement {
    // Configurable properties (can be set in Experience Builder)
    @api facebookUrl = 'https://www.facebook.com/thamesvalleypolice';
    @api twitterUrl = 'https://twitter.com/thamesvalley';
    @api instagramUrl = 'https://www.instagram.com/thamesvalleypolice';
    @api youtubeUrl = 'https://www.youtube.com/user/ThamesValleyPolice';
    
    // Dynamic current year for copyright
    get currentYear() {
        return new Date().getFullYear();
    }
    
    // Optional: Track footer link clicks for analytics
    handleLinkClick(event) {
        const linkText = event.target.textContent;
        const linkHref = event.target.href;
        
        // You can add custom analytics tracking here
        console.log('Footer link clicked:', linkText, linkHref);
        
        // Example: Fire a custom event for parent components to listen
        this.dispatchEvent(new CustomEvent('footerlinkclick', {
            detail: {
                linkText: linkText,
                linkHref: linkHref
            }
        }));
    }
    
    // Optional: Handle social media clicks
    handleSocialClick(event) {
        const platform = event.target.getAttribute('aria-label');
        
        // Track social media clicks
        console.log('Social media clicked:', platform);
        
        this.dispatchEvent(new CustomEvent('socialmediaclick', {
            detail: {
                platform: platform
            }
        }));
    }
}