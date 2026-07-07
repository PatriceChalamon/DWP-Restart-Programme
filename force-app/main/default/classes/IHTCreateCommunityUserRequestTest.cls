@isTest
public class IHTCreateCommunityUserRequestTest {
    @isTest
    static void testConstructor() {
        // Test constructor
        IHTCreateCommunityUserRequest request = new IHTCreateCommunityUserRequest();
        // Perform assertions to verify that the constructor initializes variables correctly
        System.assertEquals(null, request.personAccount);
        System.assertEquals(null, request.originalDeclarerId);
        System.assertEquals(null, request.profileId);
        System.assertEquals(null, request.permissionSetId);
    }
    }