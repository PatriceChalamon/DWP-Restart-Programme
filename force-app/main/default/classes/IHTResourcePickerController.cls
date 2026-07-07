public with sharing class IHTResourcePickerController {

    public class ResourceCandidateWrapper {
        @AuraEnabled public String resourceId;
        @AuraEnabled public String name;
        @AuraEnabled public String role;
        @AuraEnabled public String photoUrl;
        @AuraEnabled public List<SlotWindow> availableWindows;

        public ResourceCandidateWrapper(
            String resourceId,
            String name,
            String role,
            String photoUrl,
            List<SlotWindow> availableWindows
        ) {
            this.resourceId       = resourceId;
            this.name             = name;
            this.role             = role;
            this.photoUrl         = photoUrl;
            this.availableWindows = availableWindows;
        }
    }

    public class SlotWindow {
        @AuraEnabled public String startTime;
        @AuraEnabled public String endTime;

        public SlotWindow(String startTime, String endTime) {
            this.startTime = startTime;
            this.endTime   = endTime;
        }
    }

    @AuraEnabled(cacheable=false)
    public static List<ResourceCandidateWrapper> getResourceCandidates(
        String workTypeGroupId,
        String territoryId,
        String startTime,
        String endTime,
        String accountId,
        String schedulingPolicyId
    ) {
        try {
            lxscheduler.GetAppointmentCandidatesInputBuilder builder =
                new lxscheduler.GetAppointmentCandidatesInputBuilder()
                    .setWorkTypeGroupId(workTypeGroupId)
                    .setTerritoryIds(new List<String>{ territoryId })
                    .setStartTime(startTime)
                    .setEndTime(endTime)
                    .setAccountId(accountId);

            if (String.isNotBlank(schedulingPolicyId)) {
                builder.setSchedulingPolicyId(schedulingPolicyId);
            }

            lxscheduler.GetAppointmentCandidatesInput input = builder.build();
            String rawJson = lxscheduler.SchedulerResources.getAppointmentCandidates(input);

            List<Object> rawCandidates = (List<Object>) JSON.deserializeUntyped(rawJson);
            List<ResourceCandidateWrapper> results = new List<ResourceCandidateWrapper>();

            for (Object obj : rawCandidates) {
                Map<String, Object> candidate = (Map<String, Object>) obj;

                String resId    = (String) candidate.get('Id');
                String resName  = (String) candidate.get('Name');
                String resRole  = candidate.containsKey('Role') ? (String) candidate.get('Role') : null;
                String resPhoto = candidate.containsKey('PhotoUrl') ? (String) candidate.get('PhotoUrl') : null;

                List<SlotWindow> windows = new List<SlotWindow>();
                if (candidate.containsKey('availableSlots')) {
                    List<Object> slots = (List<Object>) candidate.get('availableSlots');
                    for (Object slotObj : slots) {
                        Map<String, Object> slot = (Map<String, Object>) slotObj;
                        windows.add(new SlotWindow(
                            (String) slot.get('startTime'),
                            (String) slot.get('endTime')
                        ));
                    }
                }

                results.add(new ResourceCandidateWrapper(resId, resName, resRole, resPhoto, windows));
            }

            return results;

        } catch (Exception e) {
            throw new AuraHandledException('Failed to retrieve resource candidates: ' + e.getMessage());
        }
    }
}
