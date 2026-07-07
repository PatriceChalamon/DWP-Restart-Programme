// Step 1: Archive all Online Knowledge articles
List<Knowledge__kav> articles = [
    SELECT Id, KnowledgeArticleId, PublishStatus, Title
    FROM Knowledge__kav
    WHERE PublishStatus = 'Online'
    ORDER BY ArticleNumber
];

Integer archived = 0;
Integer failed = 0;
for (Knowledge__kav art : articles) {
    try {
        KbManagement.PublishingService.archiveOnlineArticle(art.KnowledgeArticleId, null);
        archived++;
        System.debug('ARCHIVED: ' + art.Title);
    } catch(Exception e) {
        failed++;
        System.debug('FAILED: ' + art.Title + ' - ' + e.getMessage());
    }
}
System.debug('Done. Archived: ' + archived + ', Failed: ' + failed);
