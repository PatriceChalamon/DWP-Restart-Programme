import { LightningElement, api, track, wire } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';
import getMessageList from '@salesforce/apex/MessagesController.getMessageList';

export default class MessagesInbox extends NavigationMixin(LightningElement) {
    @api accountId;
    @track messages = []; 
    @track error;
    
    utrNumber = '7858845597';
    niNumber = 'JW0777734C';

    // Use the default account ID from your Apex class
    get effectiveAccountId() {
        return this.accountId || '001KB00000DfXn9YAF';
    }

    @wire(getMessageList, { accountId: '$effectiveAccountId' })
    wiredMessages({ error, data }) {
        console.log('Wire fired with accountId:', this.effectiveAccountId);
        console.log('Data received:', data);
        console.log('Error received:', error);
        
        if (data) {
            this.messages = data;
            this.error = undefined;
            console.log('Messages set:', this.messages);
        } else if (error) {
            this.error = 'Failed to load messages: ' + (error.body?.message || error.message);
            this.messages = [];
            console.error('Messages loading error', error);
        }
    }

    formatDateString(date) {
        if (!date) return '';
        const options = { day: 'numeric', month: 'long', year: 'numeric' };
        return new Date(date).toLocaleDateString('en-GB', options);
    }

    get formattedMessages() {
        if (!this.messages) return [];

        return this.messages.map(msg => ({
            ...msg,
            formattedDate: this.formatDateString(msg.messageDate) 
        }));
    }
    
    get isEmpty() {
        return this.formattedMessages.length === 0 && !this.error;
    }

    handleMessageClick(event) {
        event.preventDefault();
        const messageId = event.currentTarget.dataset.id;
        console.log('Navigating to message ID:', messageId);
        
        // Navigate to the messageDetails page with the messageId parameter
        this[NavigationMixin.Navigate]({
            type: 'comm__namedPage',
            attributes: {
                name: 'messageDetails__c'
            },
            state: {
                messageId: messageId
            }
        });
    }
}