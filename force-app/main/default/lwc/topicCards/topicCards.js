import { LightningElement } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';

export default class MyCards extends NavigationMixin(LightningElement) {
    handleCardNavigation(event) {
        const cardId = event.currentTarget.dataset.id;

        // Implement navigation logic for all 8 cards here
        switch (cardId) {
            case 'card1':
                this.navigateToPage('/northernrail/s/card1page');
                break;
            case 'card2':
                this.navigateToPage('/Jersey/s/topic/0TO7R000000xQUYWA2/domestic-abuse');
                break;
            case 'card3':
                this.navigateToPage('/northernrail/s/card3page');
                break;
            case 'card4':
                this.navigateToPage('/northernrail/s/card4page');
                break;
            case 'card5':
                this.navigateToPage('/northernrail/s/card5page');
                break;
            case 'card6':
                this.navigateToPage('/northernrail/s/card6page');
                break;
            case 'card7':
                this.navigateToPage('/northernrail/s/card7page');
                break;
            case 'card8':
                this.navigateToPage('/northernrail/s/lostproperty');
                break;
            default:
                // Handle navigation for other cards if needed
                break;
        }
    }

    navigateToPage(url) {
        this[NavigationMixin.Navigate]({
            type: 'standard__webPage',
            attributes: {
                url: url
            }
        });
    }
}