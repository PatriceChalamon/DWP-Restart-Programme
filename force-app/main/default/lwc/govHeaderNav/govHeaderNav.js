import { LightningElement, api, wire } from 'lwc';
import { NavigationMixin, CurrentPageReference } from 'lightning/navigation';

export default class GovHeaderNav extends NavigationMixin(LightningElement) {
  /** Which tab is highlighted (underline) */
  @api activeKey = 'home';

  /** Named page API names (can be overridden in Builder if you add them to the design file) */
  @api homePageName = 'Home';
  @api progressPageName = 'caseList__c';
  @api profilePageName = 'Profile__c';
  @api messagesPageName = 'Messages__c';
  @api askAgentforcePageName = 'Ask_Reggie__c';
  @api taskprogressPageName = 'Tasks__c';  

  baseItems = [
    { key: 'home',     label: 'Account home', isHome: true },
    { key: 'askAgentforce', label: 'Ask Reggie' },
    { key: 'messages', label: 'Messages' },
    { key: 'progress', label: 'Check Progress' },
    { key: 'taskprogress', label: 'Tasks' },
    { key: 'profile',  label: 'Profile and settings' },
    { key: 'signout',  label: 'Sign out' }
  ];

  get items() {
    return this.baseItems.map(i => ({
      ...i,
      ariaSelected: String(i.key === this.activeKey),
      className: `link ${i.key === this.activeKey ? 'is-active' : ''}`
    }));
  }

  /** Keep underline in sync with the current page */
  @wire(CurrentPageReference)
  setActiveFromPageRef(pageRef) {
    if (!pageRef || !pageRef.attributes) return;

    // Experience Cloud can report name under either .attributes.name or .attributes.pageName
    const name = (pageRef.attributes.name || pageRef.attributes.pageName || '').toLowerCase();

    const mapping = {
      [this.homePageName?.toLowerCase()]: 'home',
      [this.messagesPageName?.toLowerCase()]: 'messages',
      [this.progressPageName?.toLowerCase()]: 'progress',
      [this.taskprogressPageName?.toLowerCase()]: 'taskprogress',
      [this.profilePageName?.toLowerCase()]: 'profile',
      [this.askAgentforcePageName?.toLowerCase()]: 'askAgentforce'
    };

    const detectedKey = mapping[name];
    if (detectedKey && detectedKey !== this.activeKey) {
      this.activeKey = detectedKey;
    }
  }

  onSelect = (e) => {
    const key = e.currentTarget.dataset.key;
    this.activeKey = key; // immediate visual feedback
    this.navigate(key);
  };

  navigate(key) {
    if (key === 'signout') {
      // Standard Experience Cloud logout
      window.location.assign('/secur/logout.jsp');
      return;
    }

    const pageByKey = {
      home: this.homePageName,
      progress: this.progressPageName,
      taskprogress: this.taskprogressPageName,
      profile: this.profilePageName,
      messages: this.messagesPageName,
      askAgentforce: this.askAgentforcePageName
    };

    const pageName = pageByKey[key];
    if (!pageName) return;

    this[NavigationMixin.Navigate]({
      type: 'comm__namedPage',
      attributes: { name: pageName }
    });
  }
}