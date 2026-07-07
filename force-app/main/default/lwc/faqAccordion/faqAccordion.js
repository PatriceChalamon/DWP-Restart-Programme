import { LightningElement } from 'lwc';

export default class FaqAccordion extends LightningElement {
    faqData = [
        {
            id: 1,
            category: 'General',
            question: 'How do I find my Court Case Number?',
            answer: 'Your case number is usually located at the top right of any official correspondence from the court or the police. It typically starts with a series of letters followed by numbers.',
        },
        {
            id: 2,
            category: 'Process',
            question: 'What is the difference between a Magistrates\' Court and a Crown Court?',
            answer: 'Magistrates\' courts deal with less serious criminal cases, while Crown Courts deal with more serious offences. All cases start in a Magistrates\' court.',
        },
        {
            id: 3,
            category: 'Support',
            question: 'Can I get updates on my case via SMS?',
            answer: 'Yes, if you have opted into our Proactive Engagement service, you will receive automated SMS updates regarding hearing dates and status changes.',
        },
        {
            id: 4,
            category: 'Timelines',
            question: 'How long does a typical non-emergency case take?',
            answer: 'Timelines vary significantly based on the nature of the case and court availability. You can track your specific progress via the Online Portal using your Crime Reference Number.',
        }
    ];
}