public without sharing class MessagesController {

    // --- Defaults for local/dev testing (Larry Baxter IDs) ---
    private static final Id DEFAULT_ACCOUNT_ID = '001KB00000DfXn9YAF'; 
    private static final Id DEFAULT_CONTACT_ID = '003KB00000DIKXQYA5'; 

    // -------- DTO for the Message List --------
    public class MessageDTO {
        @AuraEnabled public Id messageId;
        @AuraEnabled public String sender;
        @AuraEnabled public String subject;
        @AuraEnabled public Date messageDate;
    }

    // -------- DTO for Message Detail --------
    public class MessageDetailDTO {
        @AuraEnabled public Id messageId;
        @AuraEnabled public String sender;
        @AuraEnabled public String subject;
        @AuraEnabled public Date messageDate;
        @AuraEnabled public String fromAddress;
        @AuraEnabled public String toAddress;
        @AuraEnabled public String messageBody;
    }

    /**
     * Fetches a list of messages (EmailMessages) associated with the Account.
     * Searches for emails linked via Case (ParentId) AND linked directly to the Account (RelatedToId).
     */
    @AuraEnabled(cacheable=true)
    public static List<MessageDTO> getMessageList(Id accountId) {
        
        Id accId = (accountId == null) ? DEFAULT_ACCOUNT_ID : accountId;

        System.debug('getMessageList called with accountId: ' + accId);
        System.debug('Running user: ' + UserInfo.getUserName());

        if (accId == null || !String.isNotBlank(String.valueOf(accId))) {
            return new List<MessageDTO>();
        }

        // Optional: Add security check for production use
        // Uncomment the lines below to verify user has access to the Account
        /*
        if (!canUserAccessAccount(accId)) {
            throw new AuraHandledException('You do not have access to this account');
        }
        */

        // 1. Find all Case IDs linked to the Account
        Set<Id> caseIds = new Set<Id>();
        for (Case c : [SELECT Id FROM Case WHERE AccountId = :accId]) {
            caseIds.add(c.Id);
        }
        System.debug('Found ' + caseIds.size() + ' cases for account');
        System.debug('Case IDs: ' + caseIds);

        // 2. Query EmailMessage records related either to the Case or directly to the Account
        List<EmailMessage> emails = [
            SELECT Id, Subject, CreatedDate, FromAddress, ToAddress 
            FROM EmailMessage 
            WHERE 
                (ParentId IN :caseIds OR RelatedToId = :accId)
            AND Incoming = FALSE
            ORDER BY CreatedDate DESC 
            LIMIT 50
        ];
        
        System.debug('Found ' + emails.size() + ' emails');
        
        List<MessageDTO> messages = new List<MessageDTO>();
        
        for (EmailMessage email : emails) {
            MessageDTO msg = new MessageDTO();
            msg.messageId = email.Id;
            msg.sender = 'The UK Central Government'; 
            msg.subject = email.Subject;
            msg.messageDate = email.CreatedDate.date();
            messages.add(msg);
        }

        System.debug('Returning ' + messages.size() + ' messages');
        return messages;
    }

    /**
     * Fetches detailed information for a specific EmailMessage
     */
    @AuraEnabled(cacheable=true)
    public static MessageDetailDTO getMessageDetail(Id messageId) {
        if (messageId == null) {
            throw new AuraHandledException('Message ID is required');
        }
        
        try {
            EmailMessage email = [
                SELECT Id, Subject, CreatedDate, FromAddress, ToAddress, 
                       TextBody, HtmlBody, Incoming
                FROM EmailMessage 
                WHERE Id = :messageId
                LIMIT 1
            ];
            
            MessageDetailDTO detail = new MessageDetailDTO();
            detail.messageId = email.Id;
            detail.sender = 'The UK Central Government';
            detail.subject = email.Subject;
            detail.messageDate = email.CreatedDate.date();
            detail.fromAddress = email.FromAddress;
            detail.toAddress = email.ToAddress;
            // Prefer TextBody, fall back to HtmlBody stripped of tags if needed
            detail.messageBody = String.isNotBlank(email.TextBody) 
                ? email.TextBody 
                : (String.isNotBlank(email.HtmlBody) ? email.HtmlBody.stripHtmlTags() : '');
            
            return detail;
            
        } catch (Exception e) {
            throw new AuraHandledException('Failed to load message: ' + e.getMessage());
        }
    }

    /**
     * Helper method to check if user has access to the Account
     * Uncomment and use this for production security
     */
    /*
    private static Boolean canUserAccessAccount(Id accountId) {
        try {
            // Query with user's sharing context to verify access
            List<Account> accessibleAccounts = [
                SELECT Id FROM Account 
                WHERE Id = :accountId 
                WITH SECURITY_ENFORCED
                LIMIT 1
            ];
            return !accessibleAccounts.isEmpty();
        } catch (Exception e) {
            System.debug('Access check failed: ' + e.getMessage());
            return false;
        }
    }
    */
}