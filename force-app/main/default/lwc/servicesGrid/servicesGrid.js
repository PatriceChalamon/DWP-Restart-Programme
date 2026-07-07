import { LightningElement, api, wire } from 'lwc';
import getServiceCards from '@salesforce/apex/ServiceCardController.getServiceCards';

export default class ThamesvalleyServicesGrid extends LightningElement {
    @api heading = 'How Can We Help You?';
    @api subheading = 'Access our comprehensive range of services designed to assist you quickly and efficiently.';
    @api columns = '3'; // 2, 3, or 4 columns
    @api useApexData = false; // Toggle between hardcoded and Apex data
    
    services = [];
    error;
    isLoading = true;
    
    // Hardcoded sample data as fallback
    hardcodedServices = [
        {
            id: '1',
            title: 'Submit a Report',
            description: 'Witnessed something or need to file a report? Use our streamlined online tool to submit details quickly and securely. Track your submission status anytime.',
            imageUrl: 'https://res.cloudinary.com/dqevjbera/image/upload/v1765047466/medicaloperator_g02siw.webp',
            ctaLabel: 'Learn more',
            ctaUrl: '/submit-report',
            badgeText: 'ONLINE SERVICE',
            badgeVariant: 'inverse',
            category: 'SUPPORT'
        },
        {
            id: '2',
            title: 'Latest News',
            description: 'Stay informed with the latest updates, announcements, and important notices from our organization.',
            imageUrl: 'https://res.cloudinary.com/dqevjbera/image/upload/v1765047466/medicaloperator_g02siw.webp',
            ctaLabel: 'Explore',
            ctaUrl: '/news',
            category: 'NEWS'
        },
        {
            id: '3',
            title: 'Join Our Team',
            description: 'Explore career opportunities and find your place in our growing organization.',
            imageUrl: 'https://res.cloudinary.com/dqevjbera/image/upload/v1765047466/medicaloperator_g02siw.webp',
            ctaLabel: 'Explore',
            ctaUrl: '/careers',
            category: 'CAREERS',
            variant: 'featured'
        },
        {
            id: '4',
            title: 'Request Status Update',
            description: 'Need an update on a previously submitted case? Request information through our secure portal.',
            imageUrl: 'https://res.cloudinary.com/dqevjbera/image/upload/v1765047466/medicaloperator_g02siw.webp',
            ctaLabel: 'Learn more',
            ctaUrl: '/status-update',
            category: 'SUPPORT'
        },
        {
            id: '5',
            title: 'Report Traffic Incident',
            description: 'Report or witnessed a road incident? Submit your report using our quick online form.',
            imageUrl: 'https://res.cloudinary.com/dqevjbera/image/upload/v1765047466/medicaloperator_g02siw.webp',
            ctaLabel: 'Learn more',
            ctaUrl: '/traffic-incident',
            category: 'ONLINE SERVICE'
        },
        {
            id: '6',
            title: 'Document Services',
            description: 'Access licensing, permits, and official document applications through our digital portal.',
            imageUrl: 'https://res.cloudinary.com/dqevjbera/image/upload/v1765047466/medicaloperator_g02siw.webp',
            ctaLabel: 'Learn more',
            ctaUrl: '/documents',
            category: 'SERVICES'
        },
        {
            id: '7',
            title: 'Mobile App Access',
            description: 'Download our mobile app for on-the-go access to all services, notifications, and updates.',
            imageUrl: 'https://res.cloudinary.com/dqevjbera/image/upload/v1765047466/medicaloperator_g02siw.webp',
            ctaLabel: 'Learn more',
            ctaUrl: '/mobile-app',
            category: 'TECHNOLOGY',
            badgeText: 'NEW',
            badgeVariant: 'success'
        }
    ];
    
    connectedCallback() {
        if (!this.useApexData) {
            // Use hardcoded data
            this.services = this.hardcodedServices;
            this.isLoading = false;
        }
    }
    
    @wire(getServiceCards)
    wiredServices({ error, data }) {
        if (this.useApexData) {
            if (data) {
                this.services = data;
                this.error = undefined;
                this.isLoading = false;
            } else if (error) {
                this.error = error;
                this.services = [];
                this.isLoading = false;
                console.error('Error fetching service cards:', error);
            }
        }
    }
    
    get gridClass() {
        return `services-grid cols-${this.columns}`;
    }
    
    get hasHeading() {
        return this.heading && this.heading.length > 0;
    }
    
    get hasSubheading() {
        return this.subheading && this.subheading.length > 0;
    }
    
    get hasServices() {
        return this.services && this.services.length > 0;
    }
}