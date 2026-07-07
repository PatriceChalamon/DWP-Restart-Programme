@isTest
private class IHTCreateCommunityUserTest {

    @isTest
    static void testCreateUser() {
        Id personAccountRecordTypeId =  Schema.SObjectType.Account.getRecordTypeInfosByDeveloperName().get('PersonAccount').getRecordTypeId();

        // Create person account for test primary declarer user
        Account originalPersonAccount = new Account(
            FirstName = 'primary',
            LastName = 'declarer',
            PersonEmail = 'primarydeclarer@example.com',
            RecordTypeId = personAccountRecordTypeId
        );
        insert originalPersonAccount;

        // Query the primary declarer account to get the fields
        Account ogPersonAccount = [SELECT Id, FirstName, LastName, PersonEmail, PersonContactId FROM Account WHERE Id =: originalPersonAccount.Id];

        // Create a new primary declarer User
        Profile communityProfile = [SELECT Id FROM Profile WHERE Name = 'Customer Community Plus Login User' LIMIT 1];
        User testCommunityPlusUser = new User(
            FirstName = ogPersonAccount.firstName,
            LastName = ogPersonAccount.lastName,
            Username = ogPersonAccount.PersonEmail + 'test',
            Email = ogPersonAccount.PersonEmail,
            ContactId = ogPersonAccount.PersonContactId,
            Alias = 'hmrc',
            EmailEncodingKey = 'UTF-8',
            LanguageLocaleKey = 'en_US',
            LocaleSidKey = 'en_GB',
            TimeZoneSidKey = 'Europe/London',
            ProfileId = communityProfile.Id
        );
        insert testCommunityPlusUser;

        // Query the primary declarer User to get the fields
        User ogTestCommunityPlusUser = [SELECT Id, IsPortalEnabled, ProfileId FROM User WHERE Id =: testCommunityPlusUser.Id];

        // Create a person account for secondary declarer
        Account testAccount = new Account(
            FirstName = 'Test',
            LastName = 'Account',
            PersonEmail = 'test@example.com',
            RecordTypeId = personAccountRecordTypeId
        );
        insert testAccount;

        // Query the testAccount to get the fields
        Account testPersonAccount = [SELECT Id, FirstName, LastName, PersonEmail, PersonContactId FROM Account WHERE Id =: testAccount.Id];

        // Query existing IHT Manager permission set
        PermissionSet existingPermissionSet = [SELECT Id FROM PermissionSet WHERE Name = 'IHT_Manager' LIMIT 1];

        // Prepare test request
        IHTCreateCommunityUserRequest testRequest = new IHTCreateCommunityUserRequest();
        testRequest.personAccount = testPersonAccount;
        testRequest.originalDeclarerId = ogTestCommunityPlusUser.Id;
        testRequest.profileId = ogTestCommunityPlusUser.ProfileId;
        testRequest.permissionSetId = existingPermissionSet.Id;


        // Add test request to a list
        List<IHTCreateCommunityUserRequest> testRequests = new List<IHTCreateCommunityUserRequest>();
        testRequests.add(testRequest);

        // Call the method
        Test.startTest();
            List<String> errors = IHTCreateCommunityUser.createUser(testRequests);
            // Assert no errors occurred
            System.assertEquals(0, errors.size(), 'Errors occurred: ' + String.join(errors, ', '));
        
            // Assert that a user was created
            List<User> createdUsers = [SELECT Id FROM User WHERE ContactId = :testAccount.PersonContactId];
            System.assertNotEquals(0, createdUsers.size(), 'No user was created');

            // Assert that an AccountShare was created
            List<AccountShare> createdAccountShares = [SELECT Id FROM AccountShare WHERE AccountId = :testAccount.Id];
            System.assertNotEquals(0, createdAccountShares.size(), 'No AccountShare was created');
        Test.stopTest();
    }
}