import { LightningElement, track } from 'lwc';

export default class MyComponent extends LightningElement {
    allCards = [
    { id: 1, header: 'HP - Communications Officer', description: 'Vacancy ID: 9064', description: 'Role Type: Police Staff', description: 'Type of Contract: Temporary', description: 'Salary: £30,783 - £32,772', description: 'Location: Priory Road', category: 'Police Staff' },
    { id: 2, header: 'EXT - Accreditation Officer', description: 'Vacancy ID: 9077', description: 'Role Type: Police Staff', description: 'Type of Contract: Permanent', description: 'Salary: £24,500 - £27,300', description: 'Location: Yorkshire & The Humber Area',  category: 'Police Staff' },
    { id: 3, header: 'EXT - Regional Forensic Services Support Officer', description: 'Vacancy ID: 9090', description: 'Role Type: Police Staff', description: 'Type of Contract: Permanent', description: 'Salary: £27,778 - £31,222', description: 'Location: Wakefield',  category: 'Police Staff' },
    { id: 4, header: 'HP - Asset Recovery Manager', description: 'Vacancy ID: 9082', description: 'Role Type: Police Staff', description: 'Type of Contract: Temporary', description: 'Salary: £28,000 - £36,432', description: 'Location: Priory Road', category: 'Police Staff' },
    { id: 5, header: 'HP - Force Duties Planner', description: 'Vacancy ID: 9097', description: 'Role Type: Police Staff', description: 'Type of Contract: Permanent', description: 'Salary: £23,543 - £25,666', description: 'Location: Grimsby',  category: 'Police Staff' },
    { id: 6, header: 'HP - Investigating Officer Sergeant (PSD) - EXTERNAL', description: 'Vacancy ID: 9103', description: 'Role Type: Police Officer', description: 'Type of Contract: Permanent', description: 'Salary: £33,213 - £35,555', description: 'Location: Wakefield', category: 'Police Officer' },
    { id: 7, header: 'EXT - Research', description: 'Vacancy ID: 9100', description: 'Role Type: Police Staff', description: 'Type of Contract: Temporary', description: 'Salary: £24,542 - £28,112', description: 'Location: Beverley', category: 'Police Staff' },
    { id: 8, header: 'HP - Band Volunteer Musician', description: 'Vacancy ID: 8572', description: 'Role Type: Volunteers', description: 'Type of Contract: Volunteer', description: 'Location: Beverley, Force Wide', category: 'Volunteers' },
    { id: 9, header: 'HP - Senior Digital Innovation Analyst', description: 'Vacancy ID: 9129', description: 'Role Type: Police Staff', description: 'Type of Contract: Permanent', description: 'Salary: £36,996 - £39,039', description: 'Location: Force Wide', category: 'Police Staff' },
    { id: 10, header: 'HP - Police Officer/Constable', description: 'Vacancy ID: 9852', description: 'Role Type: Police Officer', description: 'Type of Contract: Permanent', description: 'Salary: £20,531 - £31,039', description: 'Location: Force Wide', category: 'Police Officer' }
];


@track filteredCards = [...this.allCards];
    selectedCategory = '';  // Property to store the selected category

    handleFilterChange(event) {
        this.selectedCategory = event.target.value;
        this.filterCards();
    }

    handleSearchChange(event) {
        const query = event.target.value.toLowerCase();

        this.filteredCards = this.allCards.filter(card => {
            // Filtering based on category (if selected) and the search query
            const matchesCategory = this.selectedCategory ? card.category === this.selectedCategory : true;
            const matchesQuery = card.header.toLowerCase().includes(query);
            return matchesCategory && matchesQuery;
        });
    }

    filterCards() {
        const inputElement = this.template.querySelector('#searchInput');
        const query = inputElement ? inputElement.value.toLowerCase() : '';
        
        this.filteredCards = this.allCards.filter(card => {
            const matchesCategory = this.selectedCategory ? card.category === this.selectedCategory : true;
            const matchesQuery = card.header.toLowerCase().includes(query);
            return matchesCategory && matchesQuery;
        });
    }
}