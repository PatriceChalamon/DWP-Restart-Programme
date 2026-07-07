import { LightningElement, track } from 'lwc';

export default class PoliceActionCards extends LightningElement {
    @track cards = [
        {
            id: 'report',
            label: 'Report',
            iconName: 'utility:description', // Standard SF icon
            subText: 'Non-emergency',
            isOpen: false,
            wrapperClass: 'card-wrapper',
            items: [
                { label: 'Crime', class: 'dropdown-item' },
                { label: 'Domestic abuse', class: 'dropdown-item' },
                { label: 'Road traffic incident', class: 'dropdown-item' },
                { label: 'See all reporting services', class: 'dropdown-item highlight-item' }
            ]
        },
        {
            id: 'tellus',
            label: 'Tell us about',
            iconName: 'utility:chat',
            subText: 'Intelligence',
            isOpen: false,
            wrapperClass: 'card-wrapper',
            items: [
                { label: 'Suspicious activity', class: 'dropdown-item' },
                { label: 'Community safety', class: 'dropdown-item' }
            ]
        },
        {
            id: 'apply',
            label: 'Apply or register',
            iconName: 'utility:contract_alt',
            subText: 'Licensing',
            isOpen: false,
            wrapperClass: 'card-wrapper',
            items: [
                { label: 'Firearms licensing', class: 'dropdown-item' }
            ]
        },
        {
            id: 'request',
            label: 'Request',
            iconName: 'utility:event',
            subText: 'Services',
            isOpen: false,
            wrapperClass: 'card-wrapper',
            items: [
                { label: 'Freedom of information', class: 'dropdown-item' }
            ]
        },
        {
            id: 'thanks',
            label: 'Thanks & Complaints',
            iconName: 'utility:favorite',
            subText: 'Feedback',
            isOpen: false,
            wrapperClass: 'card-wrapper',
            items: [
                { label: 'Compliment an officer', class: 'dropdown-item' }
            ]
        }
    ];

    handleCardClick(event) {
        event.stopPropagation();
        const clickedId = event.currentTarget.dataset.id;
        
        this.cards = this.cards.map(card => {
            if (card.id === clickedId) {
                // Toggle clicked card
                const isOpen = !card.isOpen;
                return { 
                    ...card, 
                    isOpen: isOpen,
                    wrapperClass: isOpen ? 'card-wrapper active' : 'card-wrapper'
                };
            } else {
                // Close others
                return { ...card, isOpen: false, wrapperClass: 'card-wrapper' };
            }
        });
    }

    handleMouseLeave() {
        // Optional: Auto-close when mouse leaves the card area
        this.cards = this.cards.map(card => ({
            ...card, 
            isOpen: false, 
            wrapperClass: 'card-wrapper'
        }));
    }

    handleItemClick(event) {
        event.preventDefault();
        const label = event.target.dataset.label;
        
        // Dispatch event to parent (ThamesValleyHero) to handle navigation/search
        this.dispatchEvent(new CustomEvent('selection', {
            detail: { label: label }
        }));

        // Close dropdowns
        this.handleMouseLeave(); 
    }
}