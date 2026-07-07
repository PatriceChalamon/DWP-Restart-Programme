import { LightningElement, track } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

export default class ThamesValleyAreaFinder extends LightningElement {
    @track searchTerm = '';

    handleSearchChange(event) {
        this.searchTerm = event.target.value;
    }

    handleKeyPress(event) {
        // Trigger search on Enter key
        if (event.key === 'Enter' || event.keyCode === 13) {
            this.handleSearch();
        }
    }

    handleSearch() {
        const term = this.searchTerm.trim();
        
        if (!term) {
            this.showToast('Error', 'Please enter a postcode or address', 'error');
            return;
        }

        console.log('Searching for:', term);

        // Fire custom event with search term
        this.dispatchEvent(new CustomEvent('areasearch', {
            detail: { 
                searchTerm: term,
                searchType: 'manual'
            },
            bubbles: true,
            composed: true
        }));

        // Add your navigation or search logic here
        // Example: Navigate to area page with search parameter
        /*
        this[NavigationMixin.Navigate]({
            type: 'comm__namedPage',
            attributes: {
                name: 'Area_Information__c'
            },
            state: {
                search: term
            }
        });
        */
    }

    handleUseLocation() {
        console.log('Requesting current location...');

        // Check if geolocation is supported
        if (!navigator.geolocation) {
            this.showToast(
                'Not Supported', 
                'Geolocation is not supported by your browser. Please enter a postcode instead.', 
                'warning'
            );
            return;
        }

        // Show loading toast
        this.showToast(
            'Locating...', 
            'Getting your current location...', 
            'info'
        );

        // Request geolocation
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const latitude = position.coords.latitude;
                const longitude = position.coords.longitude;
                
                console.log('Location found:', { latitude, longitude });

                // Fire custom event with coordinates
                this.dispatchEvent(new CustomEvent('areasearch', {
                    detail: { 
                        latitude: latitude,
                        longitude: longitude,
                        searchType: 'geolocation'
                    },
                    bubbles: true,
                    composed: true
                }));

                this.showToast(
                    'Location Found', 
                    'Finding your local area information...', 
                    'success'
                );

                // Add your geolocation logic here
                // Example: Call Apex to reverse geocode or find nearest area
                /*
                findAreaByCoordinates({ lat: latitude, lng: longitude })
                    .then(result => {
                        // Navigate to area page
                    })
                    .catch(error => {
                        this.showToast('Error', 'Unable to determine your area', 'error');
                    });
                */
            },
            (error) => {
                console.error('Geolocation error:', error);
                
                let message = 'Unable to get your location. Please try entering a postcode instead.';
                
                switch(error.code) {
                    case error.PERMISSION_DENIED:
                        message = 'Location access was denied. Please enable location services and try again, or enter a postcode.';
                        break;
                    case error.POSITION_UNAVAILABLE:
                        message = 'Location information is unavailable. Please enter a postcode instead.';
                        break;
                    case error.TIMEOUT:
                        message = 'Location request timed out. Please try again or enter a postcode.';
                        break;
                }
                
                this.showToast('Location Error', message, 'error');
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0
            }
        );
    }

    handleQuickLinkClick(event) {
        event.preventDefault();
        const area = event.currentTarget.dataset.area;
        
        console.log('Quick link selected:', area);

        // Fire custom event with selected area
        this.dispatchEvent(new CustomEvent('areasearch', {
            detail: { 
                searchTerm: area,
                searchType: 'quicklink',
                area: area
            },
            bubbles: true,
            composed: true
        }));

        // Add your navigation logic here
        // Example: Navigate to specific county page
        /*
        this[NavigationMixin.Navigate]({
            type: 'comm__namedPage',
            attributes: {
                name: 'Area_Information__c'
            },
            state: {
                county: area
            }
        });
        */
    }

    showToast(title, message, variant) {
        const event = new ShowToastEvent({
            title: title,
            message: message,
            variant: variant
        });
        this.dispatchEvent(event);
    }
}