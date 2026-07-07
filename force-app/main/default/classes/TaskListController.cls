// CHANGE 'with sharing' TO 'without sharing'
public without sharing class TaskListController {
    
    @AuraEnabled(cacheable=true)
    public static List<Task> getTasksForAccount(String accountId) {
        if (String.isBlank(accountId)) {
            return new List<Task>();
        }

        // 1. Get the Account and check if it has a PersonContactId
        List<Account> accounts = [SELECT Id, PersonContactId, IsPersonAccount FROM Account WHERE Id = :accountId LIMIT 1];
        
        Set<Id> targetIds = new Set<Id>();
        targetIds.add(accountId);

        // If it's a Person Account, add the '003' Contact ID
        if (!accounts.isEmpty() && accounts[0].IsPersonAccount && accounts[0].PersonContactId != null) {
            targetIds.add(accounts[0].PersonContactId);
        }

        // 2. Query Tasks 
        return [
            SELECT Id, Subject, Priority, Status, ActivityDate 
            FROM Task 
            WHERE (WhatId IN :targetIds OR WhoId IN :targetIds)
            ORDER BY ActivityDate DESC NULLS LAST
            LIMIT 50
        ];
    }
}