public with sharing class CaseListController {

    @AuraEnabled(cacheable=true)
    public static List<Case> getCasesForAccount(Id accountId) {
        return [
            SELECT
                Id,
                CaseNumber,
                Status,
                CreatedDate,
                Contact.Name,
                Subject
            FROM Case
            WHERE AccountId = :accountId
              AND OwnerId != '005KB000002zZxCYAU' // Exclude Automated Process owner
            ORDER BY CreatedDate DESC
            LIMIT 50
        ];
    }
}