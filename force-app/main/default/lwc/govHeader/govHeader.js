import { LightningElement, track } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';

export default class GovUkHeader extends NavigationMixin(LightningElement) {
  @track menuOpen = false;
  @track searchOpen = false;

  get searchButtonTitle() {
    return this.searchOpen ? 'Close search' : 'Open search';
  }

  toggleMenu = () => {
    this.menuOpen = !this.menuOpen;
    if (this.menuOpen) this.searchOpen = false;
  };

  toggleSearch = () => {
    this.searchOpen = !this.searchOpen;
    if (this.searchOpen) this.menuOpen = false;
  };

  // UPDATED: Handles the search submission and navigation using standard search type
  handleSearchSubmit(event) {
    event.preventDefault(); // Stop the default form submission (prevents page reload)

    // Get the input element value using l-ref (assuming the ref is correct in HTML)
    const searchInput = this.template.querySelector('input[l-ref="searchInput"]');
    const searchTerm = searchInput ? searchInput.value : '';

    if (searchTerm) {
      // 1. Close the search panel
      this.searchOpen = false;

      // 2. Navigate using the standard search type
      this[NavigationMixin.Navigate]({
        type: 'standard__search',
        state: {
            // 'term' is the standard parameter for search queries in Salesforce
            term: searchTerm 
        }
      });
    }
  }

  // Navigate to the home page
  navigateToHome() {
    this[NavigationMixin.Navigate]({
      type: 'comm__namedPage',
      attributes: {
        name: 'Home' // API Name of your home page
      }
    });
  }
}