public with sharing class IHTTimeslotPickerController {

    public class AvailableSlotWrapper {
        @AuraEnabled public String startTime;
        @AuraEnabled public String endTime;

        public AvailableSlotWrapper(String startTime, String endTime) {
            this.startTime = startTime;
            this.endTime   = endTime;
        }
    }

    @AuraEnabled(cacheable=false)
    public static List<AvailableSlotWrapper> getAvailableSlots(
        String workTypeGroupId,
        String territoryId,
        String startTime,
        String endTime,
        String accountId,
        List<String> requiredResourceIds
    ) {
        try {
            lxscheduler.GetAppointmentSlotsInputBuilder builder =
                new lxscheduler.GetAppointmentSlotsInputBuilder()
                    .setWorkTypeGroupId(workTypeGroupId)
                    .setTerritoryIds(new List<String>{ territoryId })
                    .setStartTime(startTime)
                    .setEndTime(endTime)
                    .setAccountId(accountId);

            if (requiredResourceIds != null && !requiredResourceIds.isEmpty()) {
                builder.setRequiredResourceIds(requiredResourceIds);
            }

            lxscheduler.GetAppointmentSlotsInput input = builder.build();
            String rawJson = lxscheduler.SchedulerResources.getAppointmentSlots(input);

            List<Object> rawSlots = (List<Object>) JSON.deserializeUntyped(rawJson);
            List<AvailableSlotWrapper> slots = new List<AvailableSlotWrapper>();

            for (Object obj : rawSlots) {
                Map<String, Object> slot = (Map<String, Object>) obj;
                slots.add(new AvailableSlotWrapper(
                    (String) slot.get('startTime'),
                    (String) slot.get('endTime')
                ));
            }

            return slots;

        } catch (Exception e) {
            throw new AuraHandledException('Failed to retrieve appointment slots: ' + e.getMessage());
        }
    }
}
