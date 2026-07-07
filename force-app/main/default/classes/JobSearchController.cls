public without sharing class JobSearchController {

    public class JobSearchResult {
        @AuraEnabled public Integer totalCount;
        @AuraEnabled public List<JobPostingWrapper> jobs;
    }

    public class JobPostingWrapper {
        @AuraEnabled public String id;
        @AuraEnabled public String jobTitle;
        @AuraEnabled public String companyName;
        @AuraEnabled public String city;
        @AuraEnabled public String postcode;
        @AuraEnabled public String workingPattern;
        @AuraEnabled public String contractType;
        @AuraEnabled public String salaryRange;
        @AuraEnabled public String descriptionSnippet;
        @AuraEnabled public Date postingDate;
        @AuraEnabled public Boolean isDisabilityConfident;
    }

    @AuraEnabled(cacheable=false)
    public static JobSearchResult searchJobs(
        String role,
        String location,
        List<String> workingPatterns,
        List<String> contractTypes,
        List<String> salaryRanges,
        String postingDateFilter,
        Boolean disabilityConfidentOnly,
        String sortOrder,
        Integer pageNumber,
        Integer pageSize
    ) {
        Integer safePageNumber = (pageNumber == null || pageNumber < 1) ? 1 : pageNumber;
        Integer safePageSize  = (pageSize  == null || pageSize  < 1) ? 10 : pageSize;
        Integer offsetVal = (safePageNumber - 1) * safePageSize;

        String baseQuery  = buildQuery(role, location, workingPatterns, contractTypes, salaryRanges, postingDateFilter, disabilityConfidentOnly, sortOrder, false);
        String countQuery = buildQuery(role, location, workingPatterns, contractTypes, salaryRanges, postingDateFilter, disabilityConfidentOnly, sortOrder, true);

        Integer total = Database.countQuery(countQuery);

        List<Job_Vacancies__c> records = Database.query(
            baseQuery + ' LIMIT :safePageSize OFFSET :offsetVal'
        );

        List<JobPostingWrapper> wrappers = new List<JobPostingWrapper>();
        for (Job_Vacancies__c r : records) {
            JobPostingWrapper w = new JobPostingWrapper();
            w.id                    = r.Id;
            w.jobTitle              = r.Job_Title__c;
            w.companyName           = r.Company_Name__r != null ? r.Company_Name__r.Name : null;
            w.city                  = r.City__c;
            w.postcode              = r.Postcode__c;
            w.workingPattern        = r.Working_Pattern__c;
            w.contractType          = r.Contract_Type__c;
            w.salaryRange           = r.Salary_Range__c != null ? String.valueOf(r.Salary_Range__c) : null;
            w.descriptionSnippet    = r.Description__c;
            w.postingDate           = r.Posting_Date__c;
            w.isDisabilityConfident = r.Is_Disability_Confident__c;
            wrappers.add(w);
        }

        JobSearchResult result = new JobSearchResult();
        result.totalCount = total;
        result.jobs = wrappers;
        return result;
    }

    private static String buildQuery(
        String role,
        String location,
        List<String> workingPatterns,
        List<String> contractTypes,
        List<String> salaryRanges,
        String postingDateFilter,
        Boolean disabilityConfidentOnly,
        String sortOrder,
        Boolean countOnly
    ) {
        String fields = countOnly
            ? 'SELECT COUNT()'
            : 'SELECT Id, Job_Title__c, Company_Name__r.Name, City__c, Postcode__c, Working_Pattern__c, Contract_Type__c, Salary_Range__c, Description__c, Posting_Date__c, Is_Disability_Confident__c';

        String q = fields + ' FROM Job_Vacancies__c WHERE Id != null';

        if (String.isNotBlank(role)) {
            String likeRole = '%' + String.escapeSingleQuotes(role) + '%';
            q += ' AND Job_Title__c LIKE \'' + likeRole + '\'';
        }

        if (String.isNotBlank(location)) {
            String likeLoc = '%' + String.escapeSingleQuotes(location) + '%';
            q += ' AND (City__c LIKE \'' + likeLoc + '\' OR Postcode__c LIKE \'' + likeLoc + '\')';
        }

        if (workingPatterns != null && !workingPatterns.isEmpty()) {
            q += ' AND Working_Pattern__c IN (\'' + String.join(workingPatterns, '\',\'') + '\')';
        }

        if (contractTypes != null && !contractTypes.isEmpty()) {
            q += ' AND Contract_Type__c IN (\'' + String.join(contractTypes, '\',\'') + '\')';
        }

        if (salaryRanges != null && !salaryRanges.isEmpty()) {
            List<String> salaryClauses = new List<String>();
            for (String range : salaryRanges) {
                List<String> parts = range.split('-');
                if (parts.size() == 2) {
                    salaryClauses.add('(Salary_Range__c >= ' + parts[0] + ' AND Salary_Range__c <= ' + parts[1] + ')');
                }
            }
            if (!salaryClauses.isEmpty()) {
                q += ' AND (' + String.join(salaryClauses, ' OR ') + ')';
            }
        }

        if (disabilityConfidentOnly == true) {
            q += ' AND Is_Disability_Confident__c = true';
        }

        if (String.isNotBlank(postingDateFilter)) {
            Date cutoff;
            if      (postingDateFilter == 'yesterday') { cutoff = Date.today().addDays(-1); }
            else if (postingDateFilter == '3days')     { cutoff = Date.today().addDays(-3); }
            else if (postingDateFilter == '7days')     { cutoff = Date.today().addDays(-7); }
            else if (postingDateFilter == '14days')    { cutoff = Date.today().addDays(-14); }
            if (cutoff != null) {
                String cutoffStr = String.valueOf(cutoff);
                q += ' AND Posting_Date__c >= ' + cutoffStr;
            }
        }

        if (!countOnly) {
            if (sortOrder == 'salaryHigh') {
                q += ' ORDER BY Salary_Range__c DESC NULLS LAST';
            } else if (sortOrder == 'salaryLow') {
                q += ' ORDER BY Salary_Range__c ASC NULLS LAST';
            } else {
                q += ' ORDER BY Posting_Date__c DESC NULLS LAST';
            }
        }

        return q;
    }
}
