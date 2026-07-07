#!/usr/bin/env python3
"""
Updates all Knowledge articles in the DWP Restart Programme org to be
Restart Scheme / DWP focused demo content.

Workflow for Online articles:
  1. GET current article KnowledgeArticleId
  2. POST to create a draft version
  3. PATCH the draft with new content
  4. POST to publish the draft
For Draft articles: just PATCH directly.
"""

import json
import subprocess
import time
import sys
import ssl
import urllib.request
import urllib.error

# Create unverified SSL context for Salesforce org connections
SSL_CTX = ssl._create_unverified_context()

ORG_ALIAS = "trailsignup.5ebd3679b071da@salesforce.com"
API_VERSION = "67.0"

# All 69 articles mapped to DWP Restart Scheme content
# Format: articleNumber -> (title, urlName, summary, faq_question, faq_answer)
ARTICLE_DATA = {
    "000001371": (
        "What is the Restart Scheme?",
        "what-is-the-restart-scheme",
        "The Restart Scheme is a UK government employment support programme helping long-term unemployed people find sustained work.",
        "What is the Restart Scheme?",
        "The Restart Scheme is a Department for Work and Pensions (DWP) programme providing up to 12 months of intensive, personalised employment support to Universal Credit claimants who have been unemployed for 9 months or more. Providers deliver tailored coaching, skills training, and job matching to help participants move into sustained employment.",
    ),
    "000001372": (
        "What is DWP's commitment to supporting jobseekers?",
        "dwp-commitment-to-supporting-jobseekers",
        "DWP is committed to helping people find sustainable employment through a range of tailored support programmes and services.",
        "What is DWP's commitment to supporting jobseekers?",
        "DWP works to support all jobseekers into sustainable employment by providing personalised support through Work Coaches, employment programmes like the Restart Scheme, and access to job search tools. DWP is committed to reducing unemployment and helping people achieve financial independence.",
    ),
    "000001373": (
        "How does the referral process work for Restart?",
        "restart-scheme-referral-process",
        "Eligible Universal Credit claimants are referred to the Restart Scheme by their Work Coach at nine months of unemployment.",
        "How does the referral process work for Restart?",
        "When a Universal Credit claimant reaches 9 months of unemployment (or 3 months for those aged 50+ or with health conditions), their Work Coach will refer them to a Restart Scheme provider in their area. The referral is automatic and mandatory for eligible claimants. The provider will then contact the participant to arrange an initial assessment meeting.",
    ),
    "000001374": (
        "What financial support is available during Restart?",
        "financial-support-during-restart",
        "Participants in the Restart Scheme continue to receive their Universal Credit payments while engaging with the programme.",
        "What financial support is available during Restart?",
        "Restart Scheme participants continue to receive their Universal Credit payments throughout the programme. Additionally, providers can access a Participant Fund to help with practical barriers to employment such as travel costs, work clothes, tools or equipment, and childcare. Speak to your Restart provider for details on what support is available to you.",
    ),
    "000001375": (
        "How long does the Restart Scheme last?",
        "how-long-does-restart-scheme-last",
        "The Restart Scheme provides up to 12 months of employment support for eligible Universal Credit claimants.",
        "How long does the Restart Scheme last?",
        "The Restart Scheme provides up to 12 months of personalised employment support. During this time, participants work with a dedicated key worker who helps them overcome barriers to work, develop their skills, and connect with local employers. If a participant finds work during the programme, the provider will continue to offer in-work support for a further period.",
    ),
    "000001376": (
        "Can I withdraw from the Restart Scheme?",
        "can-i-withdraw-from-restart-scheme",
        "Participation in the Restart Scheme is mandatory for eligible Universal Credit claimants who are referred.",
        "Can I withdraw from the Restart Scheme?",
        "Participation in the Restart Scheme is mandatory for Universal Credit claimants who are referred by their Work Coach. Failing to attend appointments without a good reason may result in a Universal Credit sanction. If you have a genuine reason why you cannot attend — such as a health condition or caring responsibilities — you should inform your Work Coach or Restart provider as soon as possible.",
    ),
    "000001377": (
        "What happens if I miss a Restart Scheme appointment?",
        "missing-restart-scheme-appointment",
        "Missing a Restart Scheme appointment without good reason may result in a Universal Credit sanction.",
        "What happens if I miss a Restart Scheme appointment?",
        "If you miss a Restart Scheme appointment without providing a good reason, your Restart provider will notify DWP and a sanction may be applied to your Universal Credit claim. If you have a genuine reason — such as illness, a family emergency, or transport problems — contact your provider as soon as possible to reschedule. Always inform your provider in advance if you are unable to attend.",
    ),
    "000001378": (
        "How do I change my appointment with my Restart provider?",
        "change-restart-scheme-appointment",
        "Contact your Restart Scheme provider directly to reschedule or change an appointment.",
        "How do I change my appointment with my Restart provider?",
        "To change or reschedule an appointment with your Restart Scheme provider, contact them directly using the phone number or email they gave you at your initial meeting. Give as much notice as possible. Your provider's contact details are also available through your online journal on Universal Credit.",
    ),
    "000001379": (
        "What is the Restart Scheme complaints process?",
        "restart-scheme-complaints-process",
        "If you are unhappy with the service from your Restart provider, you can raise a complaint directly with them or with DWP.",
        "What is the complaints process for the Restart Scheme?",
        "If you are unhappy with the service you have received from your Restart Scheme provider, you should first raise your concern directly with the provider. Most providers have a formal complaints procedure. If you are not satisfied with the provider's response, you can escalate your complaint to DWP by contacting the Universal Credit helpline or speaking to your Work Coach.",
    ),
    "000001380": (
        "Frequently asked questions about Universal Credit and Restart",
        "faq-universal-credit-and-restart",
        "Common questions about how the Restart Scheme interacts with your Universal Credit claim.",
        "How does the Restart Scheme affect my Universal Credit?",
        "Participating in the Restart Scheme does not affect the amount of Universal Credit you receive. You continue to get your payments as normal. However, if you fail to participate without good reason, a sanction may reduce your Universal Credit payment. Any earnings from work while on the programme will be taken into account under the normal Universal Credit earnings taper rules.",
    ),
    "000001381": (
        "How do I update my personal details with DWP?",
        "update-personal-details-dwp",
        "You can update your personal details — including address, phone number and bank account — through your Universal Credit online account.",
        "How do I update my personal details with DWP?",
        "To update your personal details such as your address, phone number, or bank account information, log in to your Universal Credit account at gov.uk and go to your profile section. For changes to your name or National Insurance number, contact the Universal Credit helpline. Keep your details up to date to ensure you receive important communications and payments without delay.",
    ),
    "000001382": (
        "What should I do if I cannot access my Universal Credit account?",
        "cannot-access-universal-credit-account",
        "If you are having trouble accessing your Universal Credit account, use the account recovery options on the gov.uk sign-in page.",
        "What should I do if I cannot access my Universal Credit account?",
        "If you cannot access your Universal Credit account, go to gov.uk and select 'Forgotten your password' or 'Problems signing in' on the login page. You can reset your password using your registered email address. If you are still unable to access your account, call the Universal Credit helpline on 0800 328 5644 (free, Monday to Friday 8am to 6pm). A Work Coach can also help you access your account at your local Jobcentre.",
    ),
    "000001383": (
        "How do I improve my chances of finding work through Restart?",
        "improve-chances-finding-work-restart",
        "Work with your Restart key worker to identify your strengths, address barriers, and target roles that match your skills and experience.",
        "How do I improve my chances of finding work through Restart?",
        "To maximise your chances of finding work through the Restart Scheme: attend all appointments and be open with your key worker about your goals and barriers; update your CV and LinkedIn profile with their help; take advantage of skills training and employer events; apply for roles consistently; and ask your key worker to connect you with local employer partnerships. In-work support is available once you find a job to help you sustain employment.",
    ),
    "000001384": (
        "Loud noise or disturbance at my Jobcentre appointment",
        "jobcentre-appointment-issues",
        "If you experience issues at a Jobcentre or Restart provider appointment, speak to a member of staff or contact DWP.",
        "What should I do if I experience a problem at my Jobcentre?",
        "If you experience a disturbance, feel unsafe, or encounter any issue during a Jobcentre or Restart Scheme appointment, speak to a member of staff immediately. All Jobcentres and Restart provider premises have duty managers available. If you want to raise a formal concern, you can do so by calling the DWP complaints line or speaking to your Work Coach.",
    ),
    "000001385": (
        "Health conditions and the Restart Scheme",
        "health-conditions-restart-scheme",
        "If you have a health condition, your Restart provider will tailor support to your needs and help you find suitable work.",
        "How does the Restart Scheme support people with health conditions?",
        "If you have a physical or mental health condition, tell your Restart provider at your initial assessment. They are required to make reasonable adjustments and tailor support to your needs. They can help you access Occupational Health advice, connect you with Disability Employment Advisers, and identify roles and employers that are suitable for your circumstances. You may also be eligible for Access to Work funding from DWP.",
    ),
    "000001386": (
        "Am I eligible for the Restart Scheme?",
        "am-i-eligible-for-restart-scheme",
        "You are eligible for the Restart Scheme if you are on Universal Credit and have been unemployed for nine months or more.",
        "Am I eligible for the Restart Scheme?",
        "You are eligible for the Restart Scheme if you are claiming Universal Credit and have been unemployed for nine months or more. Some groups — including people aged 50 and over, those with health conditions, and those leaving prison — may be referred earlier. You must be in the Searching for Work conditionality group. If you are unsure whether you are eligible, ask your Work Coach at your next appointment.",
    ),
    "000001387": (
        "What employment activities can Restart support me with?",
        "employment-activities-restart-can-support",
        "Restart providers can support you with CV writing, job applications, interview preparation, skills training and employer connections.",
        "What employment activities can the Restart Scheme support me with?",
        "The Restart Scheme can support you with a wide range of employment activities including: writing and improving your CV; completing job applications; preparing for interviews; developing digital skills; sector-specific training and qualifications; volunteering and work experience placements; connecting with local employers; and accessing specialist support for those with disabilities or health conditions.",
    ),
    "000001388": (
        "How does DWP support local communities through employment?",
        "dwp-supporting-local-communities",
        "DWP works with local employers, training providers and community organisations to help unemployed people in every region find sustainable work.",
        "How does DWP support local communities through employment?",
        "DWP works closely with local authorities, employers, and community organisations to support employment in every region of the UK. Through programmes like the Restart Scheme, DWP commissions local providers who understand their regional labour markets. Employer partnerships, sector-based work academies, and community employment hubs all help connect jobseekers with sustainable local opportunities.",
    ),
    "000001389": (
        "What are the rules for Restart Scheme participants?",
        "restart-scheme-participant-rules",
        "Restart Scheme participants must attend all appointments, engage actively with their provider, and continue to meet Universal Credit conditionality requirements.",
        "What are the rules for Restart Scheme participants?",
        "As a Restart Scheme participant you are required to: attend all appointments with your provider; actively engage with the support on offer; continue to meet your Universal Credit work-search requirements; notify your provider in advance if you cannot attend an appointment; and inform your Work Coach and provider if your circumstances change. Failing to comply without good reason may result in a Universal Credit sanction.",
    ),
    "000001390": (
        "How do I reset my Universal Credit account password?",
        "reset-universal-credit-password",
        "You can reset your Universal Credit password on the gov.uk sign-in page using your registered email address.",
        "How do I reset my Universal Credit account password?",
        "To reset your Universal Credit account password, go to the Universal Credit sign-in page on gov.uk and click 'Forgot password'. Enter your registered email address and follow the instructions in the email you receive. If you no longer have access to that email address, call the Universal Credit helpline on 0800 328 5644 for assistance.",
    ),
    "000001391": (
        "Is my personal information secure with DWP?",
        "personal-information-security-dwp",
        "DWP takes the security of your personal data seriously and operates under strict data protection rules.",
        "Is my personal information secure with DWP?",
        "DWP takes the protection of your personal data very seriously. All information you provide is held securely and processed in line with UK data protection law (UK GDPR and the Data Protection Act 2018). Your data is only shared with third parties — such as Restart Scheme providers — where legally permitted and necessary to deliver services to you. You have rights to access, correct, or request deletion of your data.",
    ),
    "000001392": (
        "How do I message my Work Coach online?",
        "message-work-coach-online",
        "You can send messages to your Work Coach through the journal section of your Universal Credit online account.",
        "How do I message my Work Coach online?",
        "Log in to your Universal Credit account on gov.uk and go to the 'Journal' section. From there you can send a message to your Work Coach and view their replies. The journal is the main way to communicate with DWP about your claim. For urgent matters, you can also call the Universal Credit helpline.",
    ),
    "000001393": (
        "How to register your participation with a Restart provider",
        "register-with-restart-provider",
        "Your Restart provider will register you onto the programme at your initial assessment appointment.",
        "How do I register with a Restart Scheme provider?",
        "You do not need to register yourself — your Restart provider will register you when you attend your initial assessment appointment following your referral by a Work Coach. At this appointment you will: confirm your personal details; complete an initial needs assessment; agree an action plan; and be introduced to your dedicated key worker. Bring photo ID and any evidence of previous employment or qualifications if available.",
    ),
    "000001394": (
        "Does DWP offer support for self-employment through Restart?",
        "self-employment-support-restart",
        "The Restart Scheme can support participants who want to explore self-employment as a route into work.",
        "Does the Restart Scheme support self-employment?",
        "Yes. If you are interested in becoming self-employed, your Restart provider can help you explore this option. Support can include business planning guidance, signposting to the New Enterprise Allowance or Start Up Loans scheme, and connecting you with local enterprise partnerships. Self-employment is treated as a legitimate employment outcome under the Restart Scheme.",
    ),
    "000001395": (
        "When can I start claiming Universal Credit?",
        "when-can-i-claim-universal-credit",
        "You can claim Universal Credit if you are out of work or on a low income and are aged 18 or over (some exceptions apply for 16-17 year olds).",
        "When can I start claiming Universal Credit?",
        "You can claim Universal Credit if you are 18 or over (or in some cases 16 or 17), live in the UK, and are on a low income or out of work. You must also have less than £16,000 in savings. You can start your claim online at gov.uk/universal-credit at any point. Your claim start date will be the date you submit your claim, and your first payment will usually arrive five weeks later.",
    ),
    "000001396": (
        "How to start your job search with Restart support",
        "start-job-search-with-restart",
        "Your Restart key worker will help you create a targeted job search strategy based on your skills, experience, and local labour market opportunities.",
        "How do I start my job search with Restart support?",
        "At your first Restart appointment, your key worker will carry out a detailed assessment of your skills, experience, and employment goals. Together you will create a personalised action plan. Your key worker will help you identify suitable job roles, prepare your CV, set up job alerts on Universal Jobmatch and other job boards, and connect you with employers and training opportunities in your area.",
    ),
    "000001397": (
        "What payment methods does DWP use for Universal Credit?",
        "universal-credit-payment-methods",
        "Universal Credit is paid monthly directly into your bank, building society, or credit union account.",
        "How does DWP pay Universal Credit?",
        "Universal Credit is paid monthly in arrears, directly into your bank, building society, or credit union account. Payments are made on the same date each month, based on your initial assessment date. If you do not have a bank account, DWP can help you open a basic bank account. In exceptional circumstances, payments can be made by Post Office card account or through your local council.",
    ),
    "000001398": (
        "How do I find out about local employment events near me?",
        "local-employment-events",
        "Your Restart provider and local Jobcentre run regular employer events, job fairs, and recruitment days in your area.",
        "How do I find out about local employment events?",
        "Your Restart key worker will notify you of upcoming employer events, job fairs, and sector-specific recruitment days in your area. You can also check the DWP Find a Job website (findajob.dwp.gov.uk) for events near you. Local Jobcentres also host employer visits and work academies. Ask your key worker to add you to event mailing lists.",
    ),
    "000001399": (
        "How do I track progress on my Restart Scheme action plan?",
        "track-restart-action-plan-progress",
        "Your Restart key worker will review your action plan with you at regular appointments to track progress towards employment.",
        "How do I track progress on my Restart action plan?",
        "Your Restart key worker will review your action plan with you at every appointment, recording progress against your agreed goals. You will set short-term targets (such as submitting a set number of applications per week) and longer-term milestones (such as completing a training course). Your plan will be updated as your circumstances change. You can also ask your key worker to share a copy of your action plan with you.",
    ),
    "000001400": (
        "What should I do if I lose access to my Universal Credit account?",
        "lost-access-universal-credit-account",
        "If you lose access to your Universal Credit account, call the helpline or visit your local Jobcentre for assistance.",
        "What should I do if I lose access to my Universal Credit account?",
        "If you have lost access to your Universal Credit account — for example, because you no longer have access to your email address or phone — call the Universal Credit helpline on 0800 328 5644. Alternatively, visit your local Jobcentre and a Work Coach can help you regain access. You will need to verify your identity before access is restored.",
    ),
    "000001401": (
        "Issues with my Restart Scheme key worker",
        "issues-with-restart-key-worker",
        "If you have concerns about your Restart key worker, speak to the provider's manager or raise a formal complaint.",
        "What should I do if I have issues with my Restart key worker?",
        "If you have concerns about your Restart key worker — such as feeling your needs are not being met or experiencing unprofessional behaviour — you should first speak to the provider's duty manager or team leader. All Restart providers have a formal complaints process. If you are not satisfied, you can escalate to DWP by calling the Universal Credit helpline or raising the issue in your journal with your Work Coach.",
    ),
    "000001402": (
        "What is the difference between Universal Credit and other benefits?",
        "difference-universal-credit-other-benefits",
        "Universal Credit replaces six legacy benefits including Jobseeker's Allowance, Housing Benefit, and Tax Credits into a single monthly payment.",
        "What is the difference between Universal Credit and other benefits?",
        "Universal Credit (UC) is a single benefit that replaced six legacy benefits: Income-based Jobseeker's Allowance (JSA), Income-related Employment and Support Allowance (ESA), Income Support, Child Tax Credit, Working Tax Credit, and Housing Benefit. UC is paid monthly and adjusts automatically based on your earnings and circumstances. If you are still on legacy benefits, you will eventually be moved to UC through managed migration.",
    ),
    "000001403": (
        "Why is my Universal Credit payment lower than expected?",
        "universal-credit-payment-lower-than-expected",
        "Your Universal Credit payment may be lower if you have had a sanction, advance repayment, or have started earning.",
        "Why is my Universal Credit payment lower than expected?",
        "Your Universal Credit payment can be reduced for several reasons: earnings from work (under the taper rate); a sanction for non-compliance with conditionality; repayment of an advance payment or overpayment; third-party deductions (e.g. for rent arrears); or a change in your household circumstances. Log in to your online account to view your payment breakdown. If you think there is an error, contact the Universal Credit helpline.",
    ),
    "000001404": (
        "Restart Scheme provider performance and quality standards",
        "restart-provider-performance-standards",
        "DWP monitors Restart Scheme providers against strict performance and quality standards to ensure participants receive high-quality support.",
        "How does DWP ensure Restart providers deliver quality support?",
        "DWP sets and monitors performance standards for all Restart Scheme providers through a rigorous contract management process. Providers are assessed against job outcome rates, participant satisfaction scores, and audit findings. Underperforming providers can face financial penalties or contract termination. Participants can contribute to quality monitoring by completing feedback surveys and raising complaints.",
    ),
    "000001405": (
        "What are the benefits of completing the Restart Scheme?",
        "benefits-of-completing-restart-scheme",
        "Completing the Restart Scheme can help you find sustainable employment, gain new skills, and build confidence in the job market.",
        "What are the benefits of completing the Restart Scheme?",
        "The Restart Scheme offers a range of benefits including: a dedicated key worker who knows your individual circumstances; access to training and qualifications funded by your provider; connections to local employers and hidden job markets; support to overcome barriers such as transport, childcare, or health conditions; and in-work support once you start a job to help you sustain employment long-term.",
    ),
    "000001406": (
        "Getting started with the Restart Scheme",
        "getting-started-restart-scheme",
        "A guide to what to expect at your first Restart Scheme appointment and how to make the most of the programme.",
        "What happens at my first Restart Scheme appointment?",
        "At your first Restart Scheme appointment, your provider will: welcome you and explain how the programme works; carry out a detailed needs assessment covering your employment history, skills, and barriers to work; agree a personalised action plan with short- and medium-term employment goals; introduce you to your dedicated key worker; and explain what support and activities are available to you. Bring any relevant documents such as your CV, qualifications certificates, and ID.",
    ),
    "000001407": (
        "Why is my job search not producing results?",
        "job-search-not-producing-results",
        "If you are not getting interviews or offers, your Restart key worker can help you review and improve your approach.",
        "Why am I not getting results from my job search?",
        "If your job search is not producing results, speak to your Restart key worker. They can help you identify what might be holding you back — such as a CV that needs updating, roles that are not well matched to your skills, or gaps in your application technique. Your key worker can arrange mock interviews, CV workshops, and employer insight sessions to improve your chances. Persistence and regular review of your approach are key.",
    ),
    "000001408": (
        "Does the Restart Scheme offer any training or qualifications?",
        "restart-scheme-training-qualifications",
        "Restart providers can fund or arrange access to a range of training and qualifications relevant to your employment goals.",
        "Does the Restart Scheme offer training and qualifications?",
        "Yes. Restart providers have access to funding to support participants with training and qualifications that improve their employability. This can include sector-specific qualifications (e.g. CSCS card for construction, SIA licence for security), digital skills courses, English and maths support, and professional certificates. Discuss your training needs with your key worker who will help identify the most relevant options for your target sector.",
    ),
    "000001409": (
        "What are the benefits of sustained employment for Universal Credit claimants?",
        "benefits-of-sustained-employment-uc",
        "Sustained employment improves your financial position, wellbeing, and reduces your dependence on benefits over time.",
        "What are the benefits of sustained employment for Universal Credit claimants?",
        "Moving into sustained employment brings significant financial and personal benefits. Your Universal Credit payments will reduce gradually through the taper rate rather than stopping abruptly, so you keep 45p of every extra pound you earn above the Work Allowance. Employment also improves mental wellbeing, builds skills and experience, opens up career progression opportunities, and reduces long-term financial insecurity.",
    ),
    "000001410": (
        "Restart Scheme support stopped — what should I do?",
        "restart-scheme-support-stopped",
        "If your Restart Scheme support has unexpectedly stopped, contact your provider or your Work Coach at the Jobcentre.",
        "What should I do if my Restart Scheme support has stopped?",
        "If your Restart Scheme support appears to have stopped unexpectedly, first contact your Restart provider directly to find out why. It may be that you have reached the end of your 12-month participation period, or there may have been an administrative issue. If your provider cannot resolve the situation, speak to your Work Coach at the Jobcentre. If you still need employment support after completing Restart, ask your Work Coach about other available programmes.",
    ),
    "000001411": (
        "What is your privacy policy as a Restart participant?",
        "privacy-policy-restart-participant",
        "DWP and Restart providers process your personal data to deliver employment support, in line with UK GDPR.",
        "What is the privacy policy for Restart Scheme participants?",
        "DWP and Restart Scheme providers collect and process your personal data to deliver employment support services. This includes your contact details, employment history, health information (where relevant), and progress records. Data is processed under UK GDPR on the basis of public task. Your data may be shared between DWP and your Restart provider. You can request a copy of your data or raise a data protection concern by contacting DWP's data protection team.",
    ),
    "000001412": (
        "Universal Credit advance payments — what you need to know",
        "universal-credit-advance-payments",
        "You can request an advance payment on your Universal Credit while waiting for your first payment, which is repaid from future payments.",
        "What is a Universal Credit advance payment?",
        "If you need money while waiting for your first Universal Credit payment (which usually takes five weeks), you can apply for an advance payment. This is an interest-free loan of up to 100% of your estimated first monthly payment. You repay the advance from future UC payments, typically over 24 months. Apply through your online account or by calling the helpline. For urgent hardship, you may also be entitled to a Budgeting Advance.",
    ),
    "000001413": (
        "Why am I not getting shortlisted for jobs?",
        "not-getting-shortlisted-for-jobs",
        "If you are applying but not getting shortlisted, your Restart key worker can help you tailor your applications to each role.",
        "Why am I applying for jobs but not getting shortlisted?",
        "Not getting shortlisted usually comes down to a mismatch between your application and the job specification. Your Restart key worker can help you: tailor your CV and cover letter to each specific role; use keywords from job adverts; highlight transferable skills; ensure your application clearly answers the employer's requirements; and use the STAR technique (Situation, Task, Action, Result) for competency questions. A mock application review session can make a significant difference.",
    ),
    "000001414": (
        "'Service is temporarily unavailable' on Universal Credit",
        "service-temporarily-unavailable-universal-credit",
        "If you see this message on Universal Credit, try again later or call the helpline if the issue persists.",
        "What should I do if I see 'Service is temporarily unavailable' on Universal Credit?",
        "If you see a 'Service is temporarily unavailable' message when trying to access Universal Credit online, wait a few minutes and try again. The service undergoes scheduled maintenance, usually overnight. If the issue persists during business hours, call the Universal Credit helpline on 0800 328 5644. For urgent matters such as a missed payment, contact the helpline immediately rather than waiting for online access to be restored.",
    ),
    "000001415": (
        "How do I become eligible for the Restart Scheme?",
        "how-to-become-eligible-restart-scheme",
        "Eligibility for the Restart Scheme is determined by your Universal Credit claim history and conditionality group.",
        "How do I become eligible for the Restart Scheme?",
        "Eligibility for the Restart Scheme is not something you apply for — it is based on your Universal Credit claim. You become eligible when you have been in the Searching for Work conditionality group for nine months or more. Your Work Coach will identify when you become eligible and will refer you. If you believe you are eligible but have not been referred, raise this with your Work Coach at your next appointment.",
    ),
    "000001416": (
        "What employment marketing and communications support does Restart offer?",
        "restart-employer-marketing-support",
        "Restart providers work with local employers and run targeted job matching and recruitment events to connect participants with opportunities.",
        "What employer engagement does the Restart Scheme carry out?",
        "Restart providers actively engage with local employers to create job opportunities for participants. This includes: running employer events and recruitment days; sector-specific job fairs; employer insight sessions so participants can learn about industries; working with employers to develop pre-employment programmes; and advocating for participants through direct introductions. Your key worker can connect you with their employer network.",
    ),
    "000001417": (
        "What travel support is available for Restart Scheme appointments?",
        "travel-support-restart-appointments",
        "Your Restart provider can help with travel costs through the Participant Fund if travel is a barrier to attending appointments.",
        "Is travel support available for Restart Scheme appointments?",
        "Yes. If travel costs are a barrier to attending Restart Scheme appointments or job interviews, speak to your key worker. Providers have access to a Participant Fund that can cover travel expenses for appointments, job interviews, and work experience placements. Reimbursement arrangements vary by provider, so ask about the process at your first appointment.",
    ),
    "000001418": (
        "How do I change my Universal Credit conditionality commitments?",
        "change-universal-credit-conditionality",
        "Your conditionality commitments can be changed if your circumstances change — speak to your Work Coach to discuss a review.",
        "How do I change my Universal Credit conditionality commitments?",
        "If your circumstances change — for example, you develop a health condition, take on caring responsibilities, or start a job — you should inform your Work Coach through your online journal or at your next appointment. Your Claimant Commitment can be updated to reflect your new situation. Your Restart provider should also be informed of any changes that affect your ability to participate in the programme.",
    ),
    "000001419": (
        "How do I return to employment after a long career break?",
        "return-to-employment-after-career-break",
        "The Restart Scheme can provide tailored support to help you return to work after a long career break, including refreshing skills and rebuilding confidence.",
        "How can the Restart Scheme help me return to work after a long career break?",
        "Returning to work after a career break can feel daunting, but your Restart key worker is experienced in supporting returners. They can help you: identify how your skills have remained relevant or developed during your break; refresh technical or digital skills through training; address confidence and wellbeing issues; create a compelling CV that presents your career break positively; and connect you with returner programmes and flexible employer opportunities.",
    ),
    "000001420": (
        "Universal Credit standard allowance and work allowances",
        "universal-credit-standard-allowance",
        "Universal Credit includes a standard allowance based on your age and circumstances, with additional elements for housing, children, and disability.",
        "How is Universal Credit calculated?",
        "Your Universal Credit payment is calculated based on a standard allowance (which varies by age and whether you are single or in a couple) plus additional elements for: housing costs; children; limited capability for work; caring responsibilities; and childcare costs. Your payment is then reduced by 55p for every pound you earn above your Work Allowance (if applicable). Your payment can also be reduced by deductions for sanctions, overpayments, or advances.",
    ),
    "000001426": (
        "How to submit a request to change Restart provider",
        "request-to-change-restart-provider",
        "If you wish to change your Restart Scheme provider, contact DWP through your online journal or speak to your Work Coach.",
        "Can I change my Restart Scheme provider?",
        "In most cases, the Restart Scheme provider in your area is determined by DWP contracting and you will not be able to choose a different provider. However, if you have serious concerns about your provider — such as safeguarding issues or significant service failures — speak to your Work Coach who can escalate the matter to the DWP contract management team. Routine preferences about provider style or location are generally not sufficient grounds for a transfer.",
    ),
    "000001427": (
        "How do I reset my Universal Credit journal PIN or access code?",
        "reset-universal-credit-journal-pin",
        "Contact the Universal Credit helpline to reset your journal access if you are locked out of your account.",
        "How do I reset my Universal Credit journal access?",
        "If you are locked out of your Universal Credit journal or need to reset your access code, call the Universal Credit helpline on 0800 328 5644. You can also visit your local Jobcentre where a member of staff can help you regain access. Always use strong, unique passwords for your GOV.UK sign-in to keep your account secure.",
    ),
    "000001428": (
        "How to install and use the Universal Credit mobile service",
        "install-universal-credit-mobile-service",
        "You can access Universal Credit on your mobile or tablet through the GOV.UK website — there is no dedicated app, but the site is mobile-friendly.",
        "How do I access Universal Credit on my mobile device?",
        "There is no dedicated Universal Credit mobile app. To access your account on a mobile or tablet, go to gov.uk/universal-credit in your device's web browser and sign in with your GOV.UK account. The site is fully mobile-responsive. You can view your journal, check payment details, upload documents, and message your Work Coach from your phone. Ensure you use a secure, private internet connection when accessing your account.",
    ),
    "000001446": (
        "Frequently asked questions about Restart Scheme policy and coverage",
        "faq-restart-scheme-policy-coverage",
        "Common questions about eligibility, coverage, and policy details for the DWP Restart Scheme.",
        "What are the most frequently asked questions about Restart Scheme policy?",
        "Q: Who can be referred? A: Universal Credit claimants in the Searching for Work group at 9 months unemployed. Q: Is it mandatory? A: Yes, for eligible claimants who are referred. Q: Which regions does it cover? A: All regions of England, Scotland, and Wales. Q: How long does it last? A: Up to 12 months. Q: What if I find work partway through? A: You will receive in-work support and may exit the programme early if employment is sustained.",
    ),
}


def get_access_token():
    result = subprocess.run(
        ["sf", "org", "display", "--target-org", ORG_ALIAS, "--json"],
        capture_output=True, text=True
    )
    raw = result.stdout
    idx = raw.find("{")
    d = json.loads(raw[idx:])
    r = d["result"]
    return r["instanceUrl"], r["accessToken"]


def sf_request(method, url, token, body=None):
    data = json.dumps(body).encode() if body else None
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json",
    }
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, context=SSL_CTX) as resp:
            return resp.status, json.loads(resp.read())
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read())


def update_article(article_id, knowledge_article_id, publish_status, title, url_name, summary, faq_q, faq_a, instance_url, token):
    base = f"{instance_url}/services/data/v{API_VERSION}"

    if publish_status == "Online":
        # Create draft
        status, resp = sf_request(
            "POST",
            f"{base}/knowledgeManagement/articles/{knowledge_article_id}/versions",
            token,
            {"unpublish": False},
        )
        if status not in (200, 201):
            print(f"  ERROR creating draft for {article_id}: {status} {resp}")
            return False
        draft_id = resp.get("id", article_id)
        target_id = draft_id
    else:
        target_id = article_id

    # Update the draft
    payload = {
        "Title": title,
        "UrlName": url_name,
        "Summary": summary,
        "faq_question__c": faq_q,
        "faq_answer__c": faq_a,
        "Language": "en_US",
    }
    status, resp = sf_request(
        "PATCH",
        f"{base}/sobjects/Knowledge__kav/{target_id}",
        token,
        payload,
    )
    if status not in (200, 201, 204):
        print(f"  ERROR updating {target_id}: {status} {resp}")
        return False

    if publish_status == "Online":
        # Publish
        status, resp = sf_request(
            "POST",
            f"{base}/knowledgeManagement/articles/{knowledge_article_id}",
            token,
            {"publishStatus": "Online"},
        )
        if status not in (200, 201, 204):
            print(f"  ERROR publishing {knowledge_article_id}: {status} {resp}")
            return False

    return True


def main():
    print("Fetching org credentials...")
    instance_url, token = get_access_token()
    print(f"Connected: {instance_url}")

    # Fetch all articles
    query = "SELECT+Id,KnowledgeArticleId,ArticleNumber,PublishStatus,Language,Title+FROM+Knowledge__kav+ORDER+BY+ArticleNumber"
    _, data = sf_request("GET", f"{instance_url}/services/data/v{API_VERSION}/query?q={query}", token)
    records = data.get("records", [])
    print(f"Found {len(records)} articles\n")

    success = 0
    skipped = 0
    failed = 0

    for rec in records:
        art_num = rec["ArticleNumber"]
        art_id = rec["Id"]
        ka_id = rec["KnowledgeArticleId"]
        pub_status = rec["PublishStatus"]
        lang = rec["Language"]
        old_title = rec["Title"]

        if art_num not in ARTICLE_DATA:
            print(f"  SKIP {art_num} — no mapping defined")
            skipped += 1
            continue

        title, url_name, summary, faq_q, faq_a = ARTICLE_DATA[art_num]

        # For non-English articles, still use English DWP content (as requested)
        print(f"  [{art_num}] {old_title[:50]}")
        print(f"    -> {title}")

        ok = update_article(art_id, ka_id, pub_status, title, url_name, summary, faq_q, faq_a, instance_url, token)
        if ok:
            success += 1
            print(f"    OK")
        else:
            failed += 1
        time.sleep(0.3)  # be gentle with the API

    print(f"\nDone. Success: {success}, Failed: {failed}, Skipped: {skipped}")


if __name__ == "__main__":
    main()
