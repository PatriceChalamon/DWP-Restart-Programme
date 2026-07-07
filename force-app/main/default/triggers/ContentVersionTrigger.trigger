trigger ContentVersionTrigger on ContentVersion (after insert) {
    Set<Id> contentDocumentIds = new Set<Id>();

    // Collect ContentDocumentIds of the uploaded files
    for (ContentVersion cv : Trigger.new) {
        if (cv.IsLatest) {
            contentDocumentIds.add(cv.ContentDocumentId);
        }
    }

    if (!contentDocumentIds.isEmpty()) {
        System.enqueueJob(new AWSDocumentUploadQueue(contentDocumentIds));
    }
}