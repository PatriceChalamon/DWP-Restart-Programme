// Publish all current Draft Knowledge articles
List<Knowledge__kav> drafts = [
    SELECT Id, KnowledgeArticleId, Title, PublishStatus
    FROM Knowledge__kav
    WHERE PublishStatus = 'Draft'
    ORDER BY Title
];

System.debug('Drafts to publish: ' + drafts.size());
Integer published = 0;
Integer failed = 0;
for (Knowledge__kav kav : drafts) {
    try {
        KbManagement.PublishingService.publishArticle(kav.KnowledgeArticleId, true);
        published++;
        System.debug('PUBLISHED: ' + kav.Title);
    } catch(Exception e) {
        failed++;
        System.debug('FAILED: ' + kav.Title + ' - ' + e.getMessage());
    }
}
System.debug('Done. Published: ' + published + ', Failed: ' + failed);
