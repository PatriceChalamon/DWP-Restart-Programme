# Backend Requirements: Salesforce Scheduler Custom Timeslot API

The LWC needs an Apex controller with an `@AuraEnabled` method to fetch available appointment slots. 

## 🚨 CRITICAL WARNING 🚨
Do NOT write SOQL queries against the `TimeSlot` sObject. The `TimeSlot` object only represents generic Operating Hours. To get true availability (taking into account existing appointments, absences, and timezone conversions), you MUST use the native Scheduler API.

## Technical Specifications
1. **API to Use:** Call `lxscheduler.SchedulerResources.getAppointmentSlots(input)`.
2. **Input Builder:** Construct the payload using the `lxscheduler.GetAppointmentSlotsInputBuilder` class. 
3. **Required Parameters:** The method should accept parameters from the LWC, typically:
   - `workTypeGroupId` (String)
   - `territoryId` (String)
   - `requiredResourceIds` (List<String> - optional, if selecting a specific person)
   - `startTime` (String format: 'yyyy-MM-dd\'T\'HH:mm:ssZ')
   - `endTime` (String format: 'yyyy-MM-dd\'T\'HH:mm:ssZ')
   - `accountId` (String)
4. **Return Format:** The `getAppointmentSlots` method returns a JSON array of available timeframes. Parse this JSON and return a custom Apex Wrapper Class (e.g., `AvailableSlotWrapper`) containing `startTime` and `endTime` back to the LWC. Do NOT return standard `TimeSlot` sObjects.
5. **Error Handling:** Wrap the API call in a try-catch block and throw an `AuraHandledException` if the Scheduler API returns an error.