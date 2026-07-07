import { LightningElement } from 'lwc';

export default class HrDashboard extends LightningElement {
    tileData = [
        {
            title: 'Request Service',
            icon: 'standard:service_request',
            subtitle: 'Request and manage service requests',
            bullets: ['Request services', 'Request tracking', 'Request applications']
        },
        {
            title: 'Leave Management',
            icon: 'standard:event',
            subtitle: 'Request and manage annual leave, sick leave and special leave',
            bullets: ['Annual leave requests', 'Sick leave tracking', 'Special leave applications']
        },
        {
            title: 'Training & Development',
            icon: 'standard:education',
            subtitle: 'View available courses, training material and career progression',
            bullets: ['Course catalogue', 'Training history', 'Career development plans']
        },
        {
            title: 'Documents & Forms',
            icon: 'standard:document',
            subtitle: 'Access HR policies, forms and personal documentation',
            bullets: ['Policy handbook', 'Electronic signatures', 'Downloadable templates']
        },
        {
            title: 'Personnel Records',
            icon: 'standard:contact',
            subtitle: 'Update personal information and view employment history',
            bullets: ['Address updates', 'Emergency contacts', 'Certification records']
        },
        {
            title: 'Support & Queries',
            icon: 'standard:question_feed',
            subtitle: 'Get help with HR matters and submission requests',
            bullets: ['Knowledge base', 'Submit HR ticket', 'Live chat support']
        },
        {
            title: 'Payroll & Benefits',
            icon: 'standard:currency',
            subtitle: 'Access payslips, tax information and benefits enrollment',
            bullets: ['Monthly payslips', 'Tax documents', 'Benefits management']
        },
        {
            title: 'IT Asset Management',
            icon: 'standard:laptop',
            subtitle: 'Manage your hardware, software access, and technical setup',
            bullets: ['Hardware requests', 'Software licensing', 'Device return portal']
        }
    ];
}