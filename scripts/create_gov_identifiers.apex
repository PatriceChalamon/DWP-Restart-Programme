// Create GOV Identifier records for all 30 person accounts
// Each person gets: NINo (Green), NHS Number (Green), Universal Credit ref (G/A/R)
// Half also get a Passport or Driving Licence
// Order: LastName, FirstName (same as other scripts)
//
// Data per person (9 fields, pipe-separated):
//   nino | nhs | ucref | uc_validity | extra_type | extra_id | extra_validity
//   (extra_type/id/validity are empty string if no 4th record)
//
// Persons: 0=Allegri, 1=Axworth, 2=L.Baxter, 3=T.Baxter, 4=Bullock,
//   5=Colli, 6=Collins, 7=Frost, 8=Garcia, 9=Gonzales, 10=Grace,
//   11=Hartman, 12=Hoskins, 13=Houston, 14=Janzen, 15=Macintosh,
//   16=Malmin, 17=McNeil, 18=Passini, 19=Peterson, 20=Rende,
//   21=Simpson, 22=Smith, 23=Sullivan, 24=Sutherland, 25=Warkentine,
//   26=Weiss, 27=Welch, 28=Wells, 29=Young

List<String> rows = new List<String>{
    'JA 34 56 21 C|485 777 3456|UC-2019-JA0001|Green|Passport|102345678|Green',
    'HA 23 45 78 B|621 354 9876|UC-2020-HA0002|Green|||',
    'LB 45 67 89 A|783 216 4523|UC-2016-LB0003|Amber|Driving Licence|BAXTE503156LJ9MA|Green',
    'TB 12 34 56 C|514 932 8761|UC-2018-TB0004|Green|||',
    'TB 98 76 54 D|924 567 1238|UC-2021-TB0005|Green|Passport|987654321|Amber',
    'CC 56 78 91 B|387 614 2950|UC-2017-CC0006|Red|||',
    'DC 23 45 67 A|812 345 6790|UC-2022-DC0007|Green|Driving Licence|COLLI801156DC9AB|Green',
    'AF 78 90 12 C|245 678 9013|UC-2015-AF0008|Amber|Passport|456789012|Red',
    'MG 34 56 78 B|678 901 2345|UC-2019-MG0009|Green|||',
    'LG 01 23 45 D|412 345 6789|UC-2020-LG0010|Green|Driving Licence|GONZA805196LG9CD|Green',
    'NG 67 89 01 C|745 678 9012|UC-2023-NG0011|Green|Passport|678901234|Green',
    'RH 23 45 67 A|278 901 2345|UC-2016-RH0012|Amber|||',
    'GH 90 12 34 B|501 234 5678|UC-2021-GH0013|Green|Passport|901234567|Green',
    'PH 56 78 90 C|834 567 8901|UC-2017-PH0014|Green|Driving Licence|HOUST512316PH9EF|Green',
    'RJ 12 34 56 D|367 890 1234|UC-2018-RJ0015|Amber|||',
    'DM 89 01 23 A|690 123 4567|UC-2019-DM0016|Green|Passport|234567890|Green',
    'MM 45 67 89 B|123 456 7890|UC-2021-MM0017|Green|||',
    'SM 01 23 45 C|456 789 0123|UC-2020-SM0018|Green|Driving Licence|MCNEI709076SM9GH|Amber',
    'MP 78 90 12 D|789 012 3456|UC-2016-MP0019|Red|Passport|789012345|Green',
    'AP 34 56 78 A|212 345 6789|UC-2022-AP0020|Green|||',
    'KR 90 12 34 B|545 678 9012|UC-2023-KR0021|Green|Driving Licence|RENDE511306KR9IJ|Green',
    'RS 56 78 90 C|878 901 2345|UC-2015-RS0022|Amber|Passport|567890123|Green',
    'MS 23 45 67 D|301 234 5678|UC-2018-MS0023|Green|||',
    'NS 89 01 23 A|624 567 8901|UC-2020-NS0024|Green|Driving Licence|SULLI905116NS9KL|Green',
    'SS 45 67 89 B|147 890 1234|UC-2017-SS0025|Green|Passport|456789013|Green',
    'BW 01 23 45 C|470 123 4567|UC-2019-BW0026|Amber|||',
    'RW 67 89 01 D|793 456 7890|UC-2021-RW0027|Green|Passport|123789456|Amber',
    'MW 23 45 67 A|216 789 0123|UC-2022-MW0028|Green|Driving Licence|WELCH705146MW9MN|Green',
    'KW 90 12 34 B|549 012 3456|UC-2018-KW0029|Red|||',
    'BY 56 78 90 C|872 345 6789|UC-2024-BY0030|Green|Passport|890123456|Green'
};

List<Account> persons = [
    SELECT Id
    FROM Account
    WHERE IsPersonAccount = true
    ORDER BY LastName, FirstName
];

List<GOV_Identifiers__c> toInsert = new List<GOV_Identifiers__c>();

for (Integer i = 0; i < persons.size(); i++) {
    Id accId = persons[i].Id;
    List<String> f = rows[i].split('\\|', -1);
    String nino    = f[0];
    String nhs     = f[1];
    String ucref   = f[2];
    String ucVal   = f[3];
    String exType  = f[4];
    String exId    = f[5];
    String exVal   = f[6];

    // NINo
    toInsert.add(new GOV_Identifiers__c(
        Customer_Account__c = accId,
        Type__c             = 'NINo',
        Identifier__c       = nino,
        Validity__c         = 'Green'
    ));
    // NHS Number
    toInsert.add(new GOV_Identifiers__c(
        Customer_Account__c = accId,
        Type__c             = 'NHS Number',
        Identifier__c       = nhs,
        Validity__c         = 'Green'
    ));
    // Universal Credit ref
    toInsert.add(new GOV_Identifiers__c(
        Customer_Account__c = accId,
        Type__c             = 'Universal Credit ref',
        Identifier__c       = ucref,
        Validity__c         = ucVal
    ));
    // Optional extra identifier
    if (String.isNotBlank(exType)) {
        toInsert.add(new GOV_Identifiers__c(
            Customer_Account__c = accId,
            Type__c             = exType,
            Identifier__c       = exId,
            Validity__c         = exVal
        ));
    }
}

insert toInsert;
System.debug('Inserted: ' + toInsert.size() + ' GOV Identifier records.');

// Summary by type and validity
Map<String, Integer> byType = new Map<String, Integer>();
Map<String, Integer> byVal  = new Map<String, Integer>();
for (GOV_Identifiers__c g : [SELECT Type__c, Validity__c FROM GOV_Identifiers__c]) {
    byType.put(g.Type__c, (byType.containsKey(g.Type__c) ? byType.get(g.Type__c) : 0) + 1);
    byVal.put(g.Validity__c,  (byVal.containsKey(g.Validity__c)  ? byVal.get(g.Validity__c)  : 0) + 1);
}
System.debug('By type: '     + byType);
System.debug('By validity: ' + byVal);
