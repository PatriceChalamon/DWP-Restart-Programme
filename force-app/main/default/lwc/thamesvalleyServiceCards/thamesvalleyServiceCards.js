import { LightningElement, api } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';

export default class thamesvalleyServiceCard extends NavigationMixin(LightningElement) {
    @api title;
    @api description;
    @api imageUrl;
    @api ctaLabel = 'Learn more';
    @api ctaUrl;
    @api badgeText;
    @api badgeVariant = 'inverse'; // inverse, success, warning, error
    @api category;
    @api variant = 'standard'; // standard, featured, compact
    @api iconName; // For cards that use icons instead of images
    
    get cardClass() {
        return `service-card ${this.variant === 'featured' ? 'featured' : ''}`;
    }
    
    get hasBadge() {
        return this.badgeText && this.badgeText.length > 0;
    }
    
    get hasImage() {
        return this.imageUrl && this.imageUrl.length > 0;
    }
    
    get hasIcon() {
        return this.iconName && this.iconName.length > 0;
    }
    
    get displayImage() {
        return this.hasImage || this.hasIcon;
    }
    
    handleCardClick(event) {
        // Prevent navigation if clicking on the CTA button
        if (event.target.closest('.cta-button')) {
            return;
        }
        
        if (this.ctaUrl) {
            this.navigateToUrl();
        }
    }
    
    handleCtaClick(event) {
        event.stopPropagation();
        this.navigateToUrl();
    }
    
    navigateToUrl() {
        if (!this.ctaUrl) return;
        
        // Check if it's an internal Salesforce URL or external
        if (this.ctaUrl.startsWith('/') || this.ctaUrl.startsWith('http')) {
            // External or relative URL
            this[NavigationMixin.Navigate]({
                type: 'standard__webPage',
                attributes: {
                    url: this.ctaUrl
                }
            });
        } else {
            // Assume it's a named page in Experience Cloud
            this[NavigationMixin.Navigate]({
                type: 'comm__namedPage',
                attributes: {
                    name: this.ctaUrl
                }
            });
        }
    }
}