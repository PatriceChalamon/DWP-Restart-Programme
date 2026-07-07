// Batch 1: Create and publish 20 DWP Restart Scheme Knowledge articles
List<Knowledge__kav> toInsert = new List<Knowledge__kav>();
List<String[]> articles = new List<String[]>{
    new String[]{'What is the Restart Scheme?', 'what-is-the-restart-scheme',
        'The Restart Scheme is a UK government employment support programme helping long-term unemployed people find sustained work.',
        'What is the Restart Scheme?',
        'The Restart Scheme is a Department for Work and Pensions (DWP) programme providing up to 12 months of intensive, personalised employment support to Universal Credit claimants who have been unemployed for 9 months or more. Providers deliver tailored coaching, skills training, and job matching to help participants move into sustained employment.'},
    new String[]{'What is DWP\'s commitment to supporting jobseekers?', 'dwp-commitment-to-supporting-jobseekers',
        'DWP is committed to helping people find sustainable employment through a range of tailored support programmes and services.',
        'What is DWP\'s commitment to supporting jobseekers?',
        'DWP works to support all jobseekers into sustainable employment by providing personalised support through Work Coaches, employment programmes like the Restart Scheme, and access to job search tools. DWP is committed to reducing unemployment and helping people achieve financial independence.'},
    new String[]{'How does the referral process work for Restart?', 'restart-scheme-referral-process',
        'Eligible Universal Credit claimants are referred to the Restart Scheme by their Work Coach at nine months of unemployment.',
        'How does the referral process work for Restart?',
        'When a Universal Credit claimant reaches 9 months of unemployment (or 3 months for those aged 50+ or with health conditions), their Work Coach will refer them to a Restart Scheme provider in their area. The referral is automatic and mandatory for eligible claimants. The provider will then contact the participant to arrange an initial assessment meeting.'},
    new String[]{'What financial support is available during Restart?', 'financial-support-during-restart',
        'Participants in the Restart Scheme continue to receive their Universal Credit payments while engaging with the programme.',
        'What financial support is available during Restart?',
        'Restart Scheme participants continue to receive their Universal Credit payments throughout the programme. Additionally, providers can access a Participant Fund to help with practical barriers to employment such as travel costs, work clothes, tools or equipment, and childcare. Speak to your Restart provider for details on what support is available to you.'},
    new String[]{'How long does the Restart Scheme last?', 'how-long-does-restart-scheme-last',
        'The Restart Scheme provides up to 12 months of employment support for eligible Universal Credit claimants.',
        'How long does the Restart Scheme last?',
        'The Restart Scheme provides up to 12 months of personalised employment support. During this time, participants work with a dedicated key worker who helps them overcome barriers to work, develop their skills, and connect with local employers. If a participant finds work during the programme, the provider will continue to offer in-work support for a further period.'},
    new String[]{'Can I withdraw from the Restart Scheme?', 'can-i-withdraw-from-restart-scheme',
        'Participation in the Restart Scheme is mandatory for eligible Universal Credit claimants who are referred.',
        'Can I withdraw from the Restart Scheme?',
        'Participation in the Restart Scheme is mandatory for Universal Credit claimants who are referred by their Work Coach. Failing to attend appointments without a good reason may result in a Universal Credit sanction. If you have a genuine reason why you cannot attend — such as a health condition or caring responsibilities — you should inform your Work Coach or Restart provider as soon as possible.'},
    new String[]{'What happens if I miss a Restart Scheme appointment?', 'missing-restart-scheme-appointment',
        'Missing a Restart Scheme appointment without good reason may result in a Universal Credit sanction.',
        'What happens if I miss a Restart Scheme appointment?',
        'If you miss a Restart Scheme appointment without providing a good reason, your Restart provider will notify DWP and a sanction may be applied to your Universal Credit claim. If you have a genuine reason — such as illness, a family emergency, or transport problems — contact your provider as soon as possible to reschedule. Always inform your provider in advance if you are unable to attend.'},
    new String[]{'How do I change my appointment with my Restart provider?', 'change-restart-scheme-appointment',
        'Contact your Restart Scheme provider directly to reschedule or change an appointment.',
        'How do I change my appointment with my Restart provider?',
        'To change or reschedule an appointment with your Restart Scheme provider, contact them directly using the phone number or email they gave you at your initial meeting. Give as much notice as possible. Your provider\'s contact details are also available through your online journal on Universal Credit.'},
    new String[]{'What is the Restart Scheme complaints process?', 'restart-scheme-complaints-process',
        'If you are unhappy with the service from your Restart provider, you can raise a complaint directly with them or with DWP.',
        'What is the complaints process for the Restart Scheme?',
        'If you are unhappy with the service you have received from your Restart Scheme provider, you should first raise your concern directly with the provider. Most providers have a formal complaints procedure. If you are not satisfied with the provider\'s response, you can escalate your complaint to DWP by contacting the Universal Credit helpline or speaking to your Work Coach.'},
    new String[]{'Frequently asked questions about Universal Credit and Restart', 'faq-universal-credit-and-restart',
        'Common questions about how the Restart Scheme interacts with your Universal Credit claim.',
        'How does the Restart Scheme affect my Universal Credit?',
        'Participating in the Restart Scheme does not affect the amount of Universal Credit you receive. You continue to get your payments as normal. However, if you fail to participate without good reason, a sanction may reduce your Universal Credit payment. Any earnings from work while on the programme will be taken into account under the normal Universal Credit earnings taper rules.'},
    new String[]{'How do I update my personal details with DWP?', 'update-personal-details-dwp',
        'You can update your personal details including address, phone number and bank account through your Universal Credit online account.',
        'How do I update my personal details with DWP?',
        'To update your personal details such as your address, phone number, or bank account information, log in to your Universal Credit account at gov.uk and go to your profile section. For changes to your name or National Insurance number, contact the Universal Credit helpline. Keep your details up to date to ensure you receive important communications and payments without delay.'},
    new String[]{'What should I do if I cannot access my Universal Credit account?', 'cannot-access-universal-credit-account',
        'If you are having trouble accessing your Universal Credit account, use the account recovery options on the gov.uk sign-in page.',
        'What should I do if I cannot access my Universal Credit account?',
        'If you cannot access your Universal Credit account, go to gov.uk and select Forgotten your password or Problems signing in on the login page. You can reset your password using your registered email address. If you are still unable to access your account, call the Universal Credit helpline on 0800 328 5644 (free, Monday to Friday 8am to 6pm). A Work Coach can also help you access your account at your local Jobcentre.'},
    new String[]{'How do I improve my chances of finding work through Restart?', 'improve-chances-finding-work-restart',
        'Work with your Restart key worker to identify your strengths, address barriers, and target roles that match your skills and experience.',
        'How do I improve my chances of finding work through Restart?',
        'To maximise your chances of finding work through the Restart Scheme: attend all appointments and be open with your key worker about your goals and barriers; update your CV and LinkedIn profile with their help; take advantage of skills training and employer events; apply for roles consistently; and ask your key worker to connect you with local employer partnerships. In-work support is available once you find a job to help you sustain employment.'},
    new String[]{'Issues at a Jobcentre or Restart Scheme appointment', 'jobcentre-appointment-issues',
        'If you experience issues at a Jobcentre or Restart provider appointment, speak to a member of staff or contact DWP.',
        'What should I do if I experience a problem at my Jobcentre?',
        'If you experience a disturbance, feel unsafe, or encounter any issue during a Jobcentre or Restart Scheme appointment, speak to a member of staff immediately. All Jobcentres and Restart provider premises have duty managers available. If you want to raise a formal concern, you can do so by calling the DWP complaints line or speaking to your Work Coach.'},
    new String[]{'Health conditions and the Restart Scheme', 'health-conditions-restart-scheme',
        'If you have a health condition, your Restart provider will tailor support to your needs and help you find suitable work.',
        'How does the Restart Scheme support people with health conditions?',
        'If you have a physical or mental health condition, tell your Restart provider at your initial assessment. They are required to make reasonable adjustments and tailor support to your needs. They can help you access Occupational Health advice, connect you with Disability Employment Advisers, and identify roles and employers that are suitable for your circumstances. You may also be eligible for Access to Work funding from DWP.'},
    new String[]{'Am I eligible for the Restart Scheme?', 'am-i-eligible-for-restart-scheme',
        'You are eligible for the Restart Scheme if you are on Universal Credit and have been unemployed for nine months or more.',
        'Am I eligible for the Restart Scheme?',
        'You are eligible for the Restart Scheme if you are claiming Universal Credit and have been unemployed for nine months or more. Some groups including people aged 50 and over, those with health conditions, and those leaving prison may be referred earlier. You must be in the Searching for Work conditionality group. If you are unsure whether you are eligible, ask your Work Coach at your next appointment.'},
    new String[]{'What employment activities can Restart support me with?', 'employment-activities-restart-can-support',
        'Restart providers can support you with CV writing, job applications, interview preparation, skills training and employer connections.',
        'What employment activities can the Restart Scheme support me with?',
        'The Restart Scheme can support you with a wide range of employment activities including: writing and improving your CV; completing job applications; preparing for interviews; developing digital skills; sector-specific training and qualifications; volunteering and work experience placements; connecting with local employers; and accessing specialist support for those with disabilities or health conditions.'},
    new String[]{'How does DWP support local communities through employment?', 'dwp-supporting-local-communities',
        'DWP works with local employers, training providers and community organisations to help unemployed people in every region find sustainable work.',
        'How does DWP support local communities through employment?',
        'DWP works closely with local authorities, employers, and community organisations to support employment in every region of the UK. Through programmes like the Restart Scheme, DWP commissions local providers who understand their regional labour markets. Employer partnerships, sector-based work academies, and community employment hubs all help connect jobseekers with sustainable local opportunities.'},
    new String[]{'What are the rules for Restart Scheme participants?', 'restart-scheme-participant-rules',
        'Restart Scheme participants must attend all appointments, engage actively with their provider, and continue to meet Universal Credit conditionality requirements.',
        'What are the rules for Restart Scheme participants?',
        'As a Restart Scheme participant you are required to: attend all appointments with your provider; actively engage with the support on offer; continue to meet your Universal Credit work-search requirements; notify your provider in advance if you cannot attend an appointment; and inform your Work Coach and provider if your circumstances change. Failing to comply without good reason may result in a Universal Credit sanction.'},
    new String[]{'How do I reset my Universal Credit account password?', 'reset-universal-credit-password',
        'You can reset your Universal Credit password on the gov.uk sign-in page using your registered email address.',
        'How do I reset my Universal Credit account password?',
        'To reset your Universal Credit account password, go to the Universal Credit sign-in page on gov.uk and click Forgot password. Enter your registered email address and follow the instructions in the email you receive. If you no longer have access to that email address, call the Universal Credit helpline on 0800 328 5644 for assistance.'}
};

for (String[] a : articles) {
    Knowledge__kav kav = new Knowledge__kav();
    kav.Title = a[0];
    kav.UrlName = a[1];
    kav.Summary = a[2];
    kav.faq_question__c = a[3];
    kav.faq_answer__c = a[4];
    toInsert.add(kav);
}

insert toInsert;
System.debug('Inserted: ' + toInsert.size() + ' articles');

// Now publish all inserted articles
Integer published = 0;
for (Knowledge__kav kav : toInsert) {
    try {
        KbManagement.PublishingService.publishArticle(kav.KnowledgeArticleId, true);
        published++;
    } catch(Exception e) {
        System.debug('Publish failed for ' + kav.Title + ': ' + e.getMessage());
    }
}
System.debug('Published: ' + published + ' articles');
