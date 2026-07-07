export default class House {
    constructor() {
        this.NumberOfBedrooms = 3;
        this.type = 'flat';
    }
}

export function getBedrooms(house) {
    return `The number of the bedrooms in the house is ${house.NumberOfBedrooms}`;
}

export function getType(house) {
    return `The type of the house is ${house.type}`;
}

export const someConstant = 'LWC for Salesforce Developers'; 
