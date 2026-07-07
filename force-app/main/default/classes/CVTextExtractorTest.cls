@IsTest
private class CVTextExtractorTest {

    @IsTest
    static void testTxtExtraction() {
        ContentVersion cv = new ContentVersion(
            Title = 'TestCV',
            PathOnClient = 'TestCV.txt',
            VersionData = Blob.valueOf('John Smith\nSoftware Engineer\n5 years experience'),
            IsMajorVersion = true
        );
        insert cv;
        cv = [SELECT Id FROM ContentVersion WHERE Id = :cv.Id LIMIT 1];

        CVTextExtractor.Request req = new CVTextExtractor.Request();
        req.contentVersionId = cv.Id;

        List<CVTextExtractor.Result> results = CVTextExtractor.extractText(
            new List<CVTextExtractor.Request>{ req }
        );

        Assert.areEqual(1, results.size());
        Assert.isTrue(results[0].cvText.contains('John Smith'));
    }

    @IsTest
    static void testInvalidId() {
        CVTextExtractor.Request req = new CVTextExtractor.Request();
        req.contentVersionId = 'invalidId';

        List<CVTextExtractor.Result> results = CVTextExtractor.extractText(
            new List<CVTextExtractor.Request>{ req }
        );

        Assert.areEqual(1, results.size());
        Assert.isTrue(results[0].cvText.startsWith('[CV extraction failed:'));
    }

    @IsTest
    static void testPdfFallback() {
        // A blob that has no printable ASCII runs (simulates a scanned image PDF)
        Blob emptyBinaryBlob = Blob.valueOf('');
        ContentVersion cv = new ContentVersion(
            Title = 'ScannedCV',
            PathOnClient = 'ScannedCV.pdf',
            VersionData = Blob.valueOf('    '),
            IsMajorVersion = true
        );
        insert cv;
        cv = [SELECT Id FROM ContentVersion WHERE Id = :cv.Id LIMIT 1];

        CVTextExtractor.Request req = new CVTextExtractor.Request();
        req.contentVersionId = cv.Id;

        List<CVTextExtractor.Result> results = CVTextExtractor.extractText(
            new List<CVTextExtractor.Request>{ req }
        );

        Assert.areEqual(1, results.size());
        // Either extracted text or a fallback message — should not be null
        Assert.isNotNull(results[0].cvText);
    }
}
