@isTest
public class IHTGovComponentHelperTest {

    @isTest
    public static void getDefaultMenuItemsTest() {
        Test.startTest();
        List<NavigationMenuItem> navItems = IHTGovComponentHelper.getDefaultMenuItems('Default_Navigation');
        for (NavigationMenuItem navigationMenuItem : navItems) {
            System.assert(navigationMenuItem.Label != null, 'NavigationMenuItem Label should not be null');
        }
        Test.stopTest();
    }

    @isTest
    public static void getPicklistValuesMapByObjectFieldTest() {
        Test.startTest();
        
        Map<String, String> sourceMap = IHTGovComponentHelper.getPicklistValuesMapByObjectField('Account.AccountSource');
        
        Assert.areNotEqual(null, sourceMap,'The picklist item should not be null');

        Test.stopTest();
    }


    @isTest
    public static void getPicklistValuesByObjectFieldTest() {
        Test.startTest();
        
        List<String> sourceMap = IHTGovComponentHelper.getPicklistValuesByObjectField('Account.AccountSource');
        
        Assert.areNotEqual(null, sourceMap,'The picklist item should not be null');

        Test.stopTest();
    }
    
}