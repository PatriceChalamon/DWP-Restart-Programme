public class IHTCreateCommunityUser {
    @InvocableMethod(label='Create User for Person Account')
    public static List<String> createUser(List<IHTCreateCommunityUserRequest> requestList) {
        List<String> errorMessages = new List<String>();
        String profileId;
        String permissionSetId;
        
        try {
            List<User> usersToCreate = new List<User>();
            List<AccountShare> accountSharesToCreate = new List<AccountShare>();

            for (IHTCreateCommunityUserRequest request : requestList) {
                Account pa = request.personAccount;
                profileId = request.profileId;
                permissionSetId = request.permissionSetId;

                System.debug(pa.PersonContactId);
                // Create a new User based on Person Account details
                User newUser = new User(
                    FirstName = pa.firstName,
                    LastName = pa.lastName,
                    Username = pa.PersonEmail + 'hmrc', // May need to adjust this
                    Email = pa.PersonEmail,
                    ContactId = pa.PersonContactId,
                    Alias = 'hmrc',
                    EmailEncodingKey = 'UTF-8',
                    LanguageLocaleKey = 'en_US',
                    LocaleSidKey = 'en_GB',
                    TimeZoneSidKey = 'Europe/London',
                    ProfileId = request.profileId
                );
                usersToCreate.add(newUser);
                System.debug(usersToCreate);

                
                // Create AccountShare for the Account
                AccountShare newAccountShare = new AccountShare(
                    AccountId = pa.Id,
                    UserOrGroupId = request.originalDeclarerId,
                    AccountAccessLevel = 'Edit',
                    OpportunityAccessLevel = 'Edit',
                    RowCause = 'Manual'
                );
                accountSharesToCreate.add(newAccountShare);

                
            }

            // Insert the new User records
            insert usersToCreate;
            System.debug(usersToCreate);

            // Insert the new AccountShare records
            insert accountSharesToCreate;
            System.debug(accountSharesToCreate);


            
            // Assign Permission Set to the created users
            List<Id> userIds = new List<Id>();
            for (User u : usersToCreate) {
                userIds.add(u.Id);
            }
            assignPermissionSet(userIds, permissionSetId);

        } catch (Exception e) {
            errorMessages.add('Error creating User: ' + e.getMessage());
        }
        
        return errorMessages;
    }

    @future
    public static void assignPermissionSet(List<Id> userIds, String permissionSetId) {
        try {
            if(String.isNotBlank(permissionSetId)){
                List<PermissionSetAssignment> psaList = new List<PermissionSetAssignment>();
                for(Id userId : userIds) {
                    psaList.add(new PermissionSetAssignment(AssigneeId = userId, PermissionSetId = permissionSetId)); // permission set ID for IHT Declarer
                }
                System.debug('Permission set ' + psaList);
                insert psaList;
            } else {
                System.debug('Permission set not found');
            }
            
        } catch (Exception e) {
            System.debug('Error assigning permission set: ' + e.getMessage());
        }
    }
}