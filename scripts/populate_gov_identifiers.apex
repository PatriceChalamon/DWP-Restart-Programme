// Delete any existing GOV_Identifiers__c records first
List<GOV_Identifiers__c> existing = [SELECT Id FROM GOV_Identifiers__c];
if (!existing.isEmpty()) {
    delete existing;
    System.debug('Deleted ' + existing.size() + ' existing records');
}

List<Account> persons = [SELECT Id FROM Account WHERE IsPersonAccount = true ORDER BY LastName, FirstName];
System.debug('Found ' + persons.size() + ' person accounts');

// Data per person: Type, Identifier, Validity
// Types: NINo, NHS Number, Passport, Driving Licence, Universal Credit ref
// Identifiers: realistic UK format values
// Validity: Green, Amber, Red
List<String> types = new List<String>{
    'NINo',               // 1
    'NHS Number',         // 2
    'Passport',           // 3
    'NINo',               // 4
    'Driving Licence',    // 5
    'NHS Number',         // 6
    'NINo',               // 7
    'Universal Credit ref', // 8
    'Passport',           // 9
    'NINo',               // 10
    'Driving Licence',    // 11
    'NHS Number',         // 12
    'NINo',               // 13
    'Passport',           // 14
    'Universal Credit ref', // 15
    'NINo',               // 16
    'NHS Number',         // 17
    'Driving Licence',    // 18
    'NINo',               // 19
    'Passport',           // 20
    'Universal Credit ref', // 21
    'NINo',               // 22
    'NHS Number',         // 23
    'NINo',               // 24
    'Driving Licence',    // 25
    'Passport',           // 26
    'NINo',               // 27
    'Universal Credit ref', // 28
    'NHS Number',         // 29
    'NINo'                // 30
};

List<String> identifiers = new List<String>{
    'AB123456C',   // NINo
    '485 777 3456', // NHS Number
    '123456789',   // Passport
    'CD789012A',   // NINo
    'DVLA9912345', // Driving Licence
    '310 246 8901', // NHS Number
    'EF345678B',   // NINo
    'UC-2024-00142', // Universal Credit ref
    '987654321',   // Passport
    'GH901234C',   // NINo
    'DVLA8823456', // Driving Licence
    '629 135 7802', // NHS Number
    'JK456789A',   // NINo
    '234567890',   // Passport
    'UC-2023-07891', // Universal Credit ref
    'LM012345B',   // NINo
    '748 024 6913', // NHS Number
    'DVLA7734567', // Driving Licence
    'NP678901C',   // NINo
    '345678901',   // Passport
    'UC-2024-03356', // Universal Credit ref
    'QR234567A',   // NINo
    '867 913 5024', // NHS Number
    'ST890123B',   // NINo
    'DVLA6645678', // Driving Licence
    '456789012',   // Passport
    'UV456789C',   // NINo
    'UC-2023-11234', // Universal Credit ref
    '986 802 4135', // NHS Number
    'WX012345A'    // NINo
};

// 21 Green, 6 Amber, 3 Red
List<String> validities = new List<String>{
    'Green','Green','Green','Green','Green',
    'Green','Amber','Green','Green','Green',
    'Green','Amber','Green','Green','Green',
    'Green','Green','Amber','Green','Green',
    'Red','Green','Amber','Green','Green',
    'Red','Green','Amber','Green','Red'
};

List<GOV_Identifiers__c> toInsert = new List<GOV_Identifiers__c>();
for (Integer i = 0; i < persons.size(); i++) {
    toInsert.add(new GOV_Identifiers__c(
        Customer_Account__c = persons[i].Id,
        Type__c             = types[i],
        Identifier__c       = identifiers[i],
        Validity__c         = validities[i]
    ));
}

insert toInsert;

Map<String,Integer> counts = new Map<String,Integer>{'Green'=>0,'Amber'=>0,'Red'=>0};
Map<String,Integer> typeCounts = new Map<String,Integer>();
for (GOV_Identifiers__c g : toInsert) {
    counts.put(g.Validity__c, counts.get(g.Validity__c) + 1);
    String t = g.Type__c;
    typeCounts.put(t, (typeCounts.containsKey(t) ? typeCounts.get(t) : 0) + 1);
}
System.debug('Inserted: ' + toInsert.size() + ' records');
System.debug('Validity distribution: ' + counts);
System.debug('Type distribution: ' + typeCounts);
