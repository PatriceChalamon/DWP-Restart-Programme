public class IHTCreateCommunityUserRequest {
    @InvocableVariable(label='Person Accounts' description='List of Person Accounts for which users need to be created.')
    public Account personAccount;

    @InvocableVariable(label='Original Declarer ID' description='ID of the original declarer')
    public String originalDeclarerId;

    @InvocableVariable(label='Customer Community Plus Login User ID' description='ID of the Customer Community Plus Login User Profile')
    public String profileId;

    @InvocableVariable(label='IHT Declarer Permission Set ID' description='IHT Declarer Permission Set')
    public String permissionSetId;
}