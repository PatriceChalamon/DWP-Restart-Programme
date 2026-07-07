// Create PersonLifeEvents for all 30 Person Accounts
// Events per person (mandatory): Date of Birth, NINo issued (DOB+16yrs),
//   Personal DWP account, Employment change
// Events per person (optional): Date of marriage, Divorce (only if married)
//
// Data: 15 integers per person, stride 15
// [dob_y,dob_m,dob_d, dwp_y,dwp_m,dwp_d, emp_y,emp_m,emp_d,
//  mar_y,mar_m,mar_d (0=none), div_y,div_m,div_d (0=none)]
// NINo date is computed as DOB + 16 years (same month/day)
// Order matches ORDER BY LastName, FirstName:
// 0:Jon Allegri, 1:Heath Axworth, 2:Larry Baxter, 3:Tammy Baxter,
// 4:Troy Bullock, 5:Chip Colli, 6:Deanna Collins, 7:Anne Frost,
// 8:Mike Garcia, 9:Lance Gonzales, 10:Nicole Grace, 11:Russell Hartman,
// 12:Gabe Hoskins, 13:Peter Houston, 14:Robert Janzen, 15:Duncan Macintosh,
// 16:Mike Malmin, 17:Stacy McNeil, 18:Mina Passini, 19:Andy Peterson,
// 20:Kari Rende, 21:Robert Simpson, 22:Mark Smith, 23:Niki Sullivan,
// 24:Steve Sutherland, 25:Bob Warkentine, 26:Robert Weiss, 27:Mike Welch,
// 28:Karen Wells, 29:Benjamin Young

List<Integer> D = new List<Integer>{
// 0: Jon Allegri — born 1975, single parent household, DWP at 20, job change 24, married 27
1975,3,14,  1995,6,1,   1999,4,15,  2002,9,7,   0,0,0,
// 1: Heath Axworth — born 1982, DWP at 19, job change 24, married 26, divorced 33
1982,7,22,  2001,9,15,  2006,3,1,   2008,6,14,  2015,11,20,
// 2: Larry Baxter — born 1968, DWP at 21, job change 26, married 29, divorced 39
1968,11,5,  1990,2,10,  1994,8,1,   1997,7,19,  2007,4,23,
// 3: Tammy Baxter — born 1971, DWP at 21, job change 26, married 28
1971,4,30,  1992,10,5,  1997,1,20,  1999,8,14,  0,0,0,
// 4: Troy Bullock — born 1985, DWP at 19, job change 25, no marriage
1985,9,17,  2005,1,10,  2010,7,1,   0,0,0,      0,0,0,
// 5: Chip Colli — born 1979, DWP at 20, job change 25, married 28
1979,6,8,   1999,11,15, 2004,5,20,  2007,3,31,  0,0,0,
// 6: Deanna Collins — born 1990, DWP at 20, job change 24, no marriage
1990,1,25,  2010,4,12,  2014,9,1,   0,0,0,      0,0,0,
// 7: Anne Frost — born 1963, DWP at 22, job change 27, married 29, divorced 38
1963,8,12,  1985,5,20,  1990,10,1,  1992,4,18,  2001,9,30,
// 8: Mike Garcia — born 1978, DWP at 20, job change 25, married 28
1978,12,3,  1999,3,21,  2003,11,1,  2006,8,12,  0,0,0,
// 9: Lance Gonzales — born 1988, DWP at 20, job change 24, no marriage
1988,5,19,  2008,8,1,   2012,4,15,  0,0,0,      0,0,0,
// 10: Nicole Grace — born 1993, DWP at 20, job change 25, no marriage
1993,2,14,  2013,7,1,   2017,11,20, 0,0,0,      0,0,0,
// 11: Russell Hartman — born 1970, DWP at 21, job change 26, married 28, divorced 39
1970,10,27, 1991,4,15,  1996,2,1,   1998,9,5,   2009,3,17,
// 12: Gabe Hoskins — born 1983, DWP at 20, job change 24, married 27
1983,7,4,   2003,10,18, 2007,5,1,   2010,9,25,  0,0,0,
// 13: Peter Houston — born 1966, DWP at 21, job change 26, married 29
1966,3,21,  1987,8,15,  1992,6,1,   1995,5,27,  0,0,0,
// 14: Robert Janzen — born 1974, DWP at 21, job change 25, married 27, divorced 39
1974,9,10,  1995,1,20,  1999,8,1,   2001,4,21,  2013,7,14,
// 15: Duncan Macintosh — born 1980, DWP at 21, job change 25, married 28
1980,12,16, 2001,5,10,  2005,9,1,   2008,11,22, 0,0,0,
// 16: Mike Malmin — born 1987, DWP at 20, job change 26, no marriage
1987,4,29,  2007,9,1,   2013,2,14,  0,0,0,      0,0,0,
// 17: Stacy McNeil — born 1991, DWP at 20, job change 25, no marriage
1991,8,7,   2011,12,1,  2016,5,18,  0,0,0,      0,0,0,
// 18: Mina Passini — born 1976, DWP at 20, job change 25, married 27
1976,1,18,  1996,6,25,  2001,3,1,   2003,10,4,  0,0,0,
// 19: Andy Peterson — born 1984, DWP at 20, job change 25, married 28
1984,6,23,  2004,9,1,   2009,4,1,   2012,7,14,  0,0,0,
// 20: Kari Rende — born 1995, DWP at 20, job change 24, no marriage
1995,11,30, 2015,3,1,   2019,8,1,   0,0,0,      0,0,0,
// 21: Robert Simpson — born 1969, DWP at 21, job change 26, married 28, divorced 37
1969,4,15,  1990,11,10, 1995,7,1,   1997,6,28,  2006,2,15,
// 22: Mark Smith — born 1972, DWP at 21, job change 26, married 28
1972,2,28,  1993,7,15,  1998,4,1,   2000,8,19,  0,0,0,
// 23: Niki Sullivan — born 1989, DWP at 20, job change 25, married 28
1989,9,11,  2009,12,1,  2014,6,15,  2017,5,20,  0,0,0,
// 24: Steve Sutherland — born 1965, DWP at 21, job change 26, married 28, divorced 38
1965,7,4,   1986,9,20,  1991,4,1,   1993,8,7,   2003,11,19,
// 25: Bob Warkentine — born 1973, DWP at 21, job change 26, married 28
1973,3,22,  1994,8,1,   1999,1,15,  2001,6,30,  0,0,0,
// 26: Robert Weiss — born 1981, DWP at 21, job change 26, married 28
1981,11,8,  2002,4,15,  2007,1,1,   2009,7,18,  0,0,0,
// 27: Mike Welch — born 1977, DWP at 21, job change 26, married 28, divorced 39
1977,5,14,  1998,10,1,  2003,6,1,   2005,4,9,   2016,9,25,
// 28: Karen Wells — born 1986, DWP at 20, job change 25, no marriage
1986,10,25, 2007,2,1,   2011,10,1,  0,0,0,      0,0,0,
// 29: Benjamin Young — born 1998, DWP at 20, job change 24, no marriage (age 28)
1998,3,7,   2018,6,1,   2022,11,1,  0,0,0,      0,0,0
};

List<Account> persons = [
    SELECT Id, FirstName, LastName, PersonContactId
    FROM Account
    WHERE IsPersonAccount = true
    ORDER BY LastName, FirstName
];

List<PersonLifeEvent> events = new List<PersonLifeEvent>();

for (Integer i = 0; i < persons.size(); i++) {
    Integer b = i * 15;
    String n = persons[i].FirstName + ' ' + persons[i].LastName;
    Id pid = persons[i].PersonContactId;

    Integer dobY = D[b],   dobM = D[b+1],  dobD = D[b+2];
    Integer dwpY = D[b+3], dwpM = D[b+4],  dwpD = D[b+5];
    Integer empY = D[b+6], empM = D[b+7],  empD = D[b+8];
    Integer marY = D[b+9], marM = D[b+10], marD = D[b+11];
    Integer divY = D[b+12],divM = D[b+13], divD = D[b+14];

    // 1. Date of Birth
    events.add(new PersonLifeEvent(
        Name = n + ' - Date of Birth',
        PrimaryPersonId = pid,
        EventType = 'Date of Birth',
        EventDate = DateTime.newInstance(dobY, dobM, dobD, 0, 0, 0)
    ));
    // 2. NINo issued (16 years after DOB — same month/day)
    events.add(new PersonLifeEvent(
        Name = n + ' - NINo issued',
        PrimaryPersonId = pid,
        EventType = 'NINo issued',
        EventDate = DateTime.newInstance(dobY + 16, dobM, dobD, 0, 0, 0)
    ));
    // 3. Personal DWP account
    events.add(new PersonLifeEvent(
        Name = n + ' - Personal DWP account',
        PrimaryPersonId = pid,
        EventType = 'Personal DWP account',
        EventDate = DateTime.newInstance(dwpY, dwpM, dwpD, 0, 0, 0)
    ));
    // 4. Employment change
    events.add(new PersonLifeEvent(
        Name = n + ' - Employment change',
        PrimaryPersonId = pid,
        EventType = 'Employment change',
        EventDate = DateTime.newInstance(empY, empM, empD, 0, 0, 0)
    ));
    // 5. Date of marriage (optional)
    if (marY > 0) {
        events.add(new PersonLifeEvent(
            Name = n + ' - Date of marriage',
            PrimaryPersonId = pid,
            EventType = 'Date of marriage',
            EventDate = DateTime.newInstance(marY, marM, marD, 0, 0, 0)
        ));
    }
    // 6. Divorce (optional — only where married)
    if (divY > 0) {
        events.add(new PersonLifeEvent(
            Name = n + ' - Divorce',
            PrimaryPersonId = pid,
            EventType = 'Divorce',
            EventDate = DateTime.newInstance(divY, divM, divD, 0, 0, 0)
        ));
    }
}

insert events;
System.debug('Inserted ' + events.size() + ' PersonLifeEvents across ' + persons.size() + ' person accounts.');

// Quick sanity check on first 3 persons
List<PersonLifeEvent> check = [
    SELECT Name, EventType, EventDate
    FROM PersonLifeEvent
    WHERE PrimaryPersonId = :persons[0].Id
    ORDER BY EventDate
];
for (PersonLifeEvent e : check) {
    System.debug(persons[0].LastName + ': ' + e.EventType + ' -> ' + e.EventDate.year());
}
