import { LightningElement } from 'lwc';

export default class PoliceStyleCards extends LightningElement {
  cards = [
    {
      id: 'contact',
      icon: '💬',
      title: 'Contact us and report',
      description: 'How to contact your local force and report online'
    },
    {
      id: 'services',
      icon: 'ℹ️',
      title: 'Services and information',
      description: 'Reporting, applications and requests'
    },
    {
      id: 'support',
      icon: '👥',
      title: 'Support',
      description: 'Advice and support for those affected by crime'
    },
    {
      id: 'performance',
      icon: '🔗',
      title: 'Performance',
      description: 'Data and statistics related to police performance'
    },
    {
      id: 'policing',
      icon: '🛡️',
      title: 'Policing in the UK',
      description: 'How policing is structured and strategic programmes'
    },
    {
      id: 'area',
      icon: '📍',
      title: 'Your area',
      description: 'Force and area crime data and interactive maps'
    }
  ];
}