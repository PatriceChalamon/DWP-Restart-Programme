/**
 * GovTaskListController.cls
 *
 * Retrieves Tasks associated with a given PersonAccount (via WhoId or WhatId).
 * For a PersonAccount the PersonContactId is used as WhoId on Tasks.
 * We also check WhatId in case Tasks are related to the Account object directly.
 */
public with sharing class GovTaskListController {

    @AuraEnabled(cacheable=true)
    public static List<Task> getTasks(String accountId) {

        if (String.isBlank(accountId)) {
            throw new AuraHandledException('Account Id is required.');
        }

        Id safeAccountId;
        try {
            safeAccountId = (Id) accountId;
        } catch (Exception e) {
            throw new AuraHandledException('Invalid Account Id: ' + accountId);
        }

        List<Account> accounts = [
            SELECT Id, PersonContactId
            FROM Account
            WHERE Id = :safeAccountId
            LIMIT 1
        ];

        if (accounts.isEmpty()) {
            throw new AuraHandledException('Account not found for Id: ' + accountId);
        }

        Account acc = accounts[0];

        Set<Id> relatedIds = new Set<Id>{ safeAccountId };
        if (acc.PersonContactId != null) {
            relatedIds.add(acc.PersonContactId);
        }

        List<Task> tasks = [
            SELECT
                Id,
                Subject,
                Description,
                Status,
                Priority,
                ActivityDate,
                OwnerId,
                Owner.Name
            FROM Task
            WHERE WhoId IN :relatedIds
               OR WhatId IN :relatedIds
            ORDER BY Subject ASC
            LIMIT 200
        ];

        // Sort in Apex: In Progress → Not Started → Waiting → Deferred → Completed
        Map<String, Integer> statusOrder = new Map<String, Integer>{
            'In Progress'             => 1,
            'Not Started'             => 2,
            'Waiting on someone else' => 3,
            'Deferred'                => 4,
            'Completed'               => 5
        };

        tasks.sort(new TaskStatusComparator(statusOrder));

        return tasks;
    }

    /**
     * Inner class — must live inside GovTaskListController.
     * Sorts Tasks by status priority, then alphabetically by Subject.
     */
    private class TaskStatusComparator implements Comparator<Task> {

        private Map<String, Integer> statusOrder;

        public TaskStatusComparator(Map<String, Integer> statusOrder) {
            this.statusOrder = statusOrder;
        }

        public Integer compare(Task a, Task b) {
            Integer orderA = statusOrder.containsKey(a.Status) ? statusOrder.get(a.Status) : 99;
            Integer orderB = statusOrder.containsKey(b.Status) ? statusOrder.get(b.Status) : 99;

            if (orderA != orderB) {
                return orderA - orderB;
            }
            if (a.Subject == null && b.Subject == null) return 0;
            if (a.Subject == null) return 1;
            if (b.Subject == null) return -1;
            return a.Subject.compareTo(b.Subject);
        }
    }
}