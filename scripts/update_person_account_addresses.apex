// Update all 30 Person Accounts with UK addresses and UK phone numbers
// Addresses spread across England, Scotland, Wales — realistic street/city/postcode combos
// Phone numbers follow UK landline format: 01xxx/02x or mobile 07xxx

List<Account> persons = [
    SELECT Id, FirstName, LastName
    FROM Account
    WHERE IsPersonAccount = true
    ORDER BY LastName, FirstName
];

// 30 UK addresses: street, city, county, postcode
// 30 UK phone numbers (mix of landlines and mobiles, all valid format)
List<String[]> ukAddresses = new List<String[]>{
    // 0: Jon Allegri
    new String[]{'14 Byrom Street', 'Manchester', 'Greater Manchester', 'M3 3HJ', '0161 832 4500'},
    // 1: Heath Axworth
    new String[]{'27 Colmore Row', 'Birmingham', 'West Midlands', 'B3 2EW', '0121 200 3710'},
    // 2: Larry Baxter
    new String[]{'8 Commercial Street', 'Leeds', 'West Yorkshire', 'LS1 6EX', '0113 245 6781'},
    // 3: Tammy Baxter
    new String[]{'52 Princes Street', 'Edinburgh', 'Midlothian', 'EH2 2DQ', '0131 225 4872'},
    // 4: Troy Bullock
    new String[]{'3 Cathedral Road', 'Cardiff', 'South Glamorgan', 'CF11 9HA', '029 2039 6200'},
    // 5: Chip Colli
    new String[]{'19 Westgate Road', 'Newcastle upon Tyne', 'Tyne and Wear', 'NE1 1SA', '0191 232 7890'},
    // 6: Deanna Collins
    new String[]{'41 King Street', 'Bristol', 'Bristol', 'BS1 4EF', '0117 929 4522'},
    // 7: Anne Frost
    new String[]{'6 Montpellier Walk', 'Cheltenham', 'Gloucestershire', 'GL50 1SD', '01242 512 340'},
    // 8: Mike Garcia
    new String[]{'33 Upper Street', 'London', 'Greater London', 'N1 0PN', '020 7359 4823'},
    // 9: Lance Gonzales
    new String[]{'72 Bold Street', 'Liverpool', 'Merseyside', 'L1 4HR', '0151 709 4321'},
    // 10: Nicole Grace
    new String[]{'15 Low Petergate', 'York', 'North Yorkshire', 'YO1 7HN', '01904 632 190'},
    // 11: Russell Hartman
    new String[]{'88 London Road', 'Sheffield', 'South Yorkshire', 'S2 4LS', '0114 275 6300'},
    // 12: Gabe Hoskins
    new String[]{'5 St Andrews Square', 'Edinburgh', 'Midlothian', 'EH2 2BD', '0131 556 7421'},
    // 13: Peter Houston
    new String[]{'22 Victoria Street', 'Belfast', 'County Antrim', 'BT1 3GE', '028 9024 5619'},
    // 14: Robert Janzen
    new String[]{'11 King Street', 'Aberdeen', 'Aberdeenshire', 'AB24 5AA', '01224 641 200'},
    // 15: Duncan Macintosh
    new String[]{'64 Buchanan Street', 'Glasgow', 'Lanarkshire', 'G1 3JU', '0141 332 5678'},
    // 16: Mike Malmin
    new String[]{'38 Grey Street', 'Newcastle upon Tyne', 'Tyne and Wear', 'NE1 6AE', '0191 261 9040'},
    // 17: Stacy McNeil
    new String[]{'7 Park Lane', 'London', 'Greater London', 'W1K 1RB', '020 7499 8300'},
    // 18: Mina Passini
    new String[]{'23 Deansgate', 'Manchester', 'Greater Manchester', 'M3 4EN', '0161 839 7400'},
    // 19: Andy Peterson
    new String[]{'50 Temple Street', 'Birmingham', 'West Midlands', 'B2 5DA', '0121 633 4050'},
    // 20: Kari Rende
    new String[]{'16 Friar Street', 'Reading', 'Berkshire', 'RG1 1DB', '0118 950 4200'},
    // 21: Robert Simpson
    new String[]{'29 Briggate', 'Leeds', 'West Yorkshire', 'LS1 6HR', '0113 243 8700'},
    // 22: Mark Smith
    new String[]{'4 High Street', 'Oxford', 'Oxfordshire', 'OX1 4BN', '01865 240 615'},
    // 23: Niki Sullivan
    new String[]{'18 Queens Road', 'Brighton', 'East Sussex', 'BN1 3XA', '01273 321 890'},
    // 24: Steve Sutherland
    new String[]{'9 Foregate Street', 'Worcester', 'Worcestershire', 'WR1 1EA', '01905 726 430'},
    // 25: Bob Warkentine
    new String[]{'55 Northumberland Street', 'Newcastle upon Tyne', 'Tyne and Wear', 'NE1 7AF', '0191 230 4100'},
    // 26: Robert Weiss
    new String[]{'31 Bath Road', 'Cheltenham', 'Gloucestershire', 'GL53 7LL', '01242 233 900'},
    // 27: Mike Welch
    new String[]{'2 Portland Street', 'Manchester', 'Greater Manchester', 'M1 3BE', '0161 228 6540'},
    // 28: Karen Wells
    new String[]{'47 St Mary Street', 'Cardiff', 'South Glamorgan', 'CF10 1AD', '029 2022 5500'},
    // 29: Benjamin Young
    new String[]{'12 Castle Street', 'Liverpool', 'Merseyside', 'L2 0NE', '0151 236 4050'}
};

List<Account> toUpdate = new List<Account>();
for (Integer i = 0; i < persons.size(); i++) {
    String[] addr = ukAddresses[i];
    Account a = new Account(Id = persons[i].Id);
    // Billing address
    a.BillingStreet  = addr[0];
    a.BillingCity    = addr[1];
    a.BillingState   = addr[2];
    a.BillingPostalCode = addr[3];
    a.BillingCountry = 'United Kingdom';
    // Shipping address (same as billing)
    a.ShippingStreet  = addr[0];
    a.ShippingCity    = addr[1];
    a.ShippingState   = addr[2];
    a.ShippingPostalCode = addr[3];
    a.ShippingCountry = 'United Kingdom';
    // Phone
    a.Phone = addr[4];
    toUpdate.add(a);
}

update toUpdate;
System.debug('Updated ' + toUpdate.size() + ' person accounts with UK addresses and phone numbers.');

// Verify first 3
List<Account> check = [
    SELECT FirstName, LastName, BillingStreet, BillingCity, BillingPostalCode, BillingCountry, Phone
    FROM Account
    WHERE IsPersonAccount = true
    ORDER BY LastName, FirstName
    LIMIT 3
];
for (Account a : check) {
    System.debug('CHECK: ' + a.FirstName + ' ' + a.LastName + ' | ' + a.BillingStreet + ', ' + a.BillingCity + ' ' + a.BillingPostalCode + ' | ' + a.Phone);
}
