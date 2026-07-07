import { LightningElement, wire, track } from 'lwc';
import { CurrentPageReference, NavigationMixin } from 'lightning/navigation';
import getMessageDetail from '@salesforce/apex/MessagesController.getMessageDetail';

export default class MessageDetails extends NavigationMixin(LightningElement) {
    @track messageDetail;
    @track error;
    @track isLoading = true;
    messageId;

    @wire(CurrentPageReference)
    getStateParameters(currentPageReference) {
        if (currentPageReference) {
            this.messageId = currentPageReference.state?.messageId;
            if (this.messageId) {
                this.loadMessageDetail();
            } else {
                this.error = 'No message ID provided';
                this.isLoading = false;
            }
        }
    }

    loadMessageDetail() {
        this.isLoading = true;
        this.error = undefined;

        getMessageDetail({ messageId: this.messageId })
            .then(data => {
                console.log('Message detail received:', data);
                this.messageDetail = data;
            })
            .catch(error => {
                console.error('Error loading message detail:', error);
                this.error = 'Failed to load message: ' + (error.body?.message || error.message);
            })
            .finally(() => {
                this.isLoading = false;
            });
    }

    get formattedDate() {
        if (!this.messageDetail?.messageDate) return '';
        const options = { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' };
        return new Date(this.messageDetail.messageDate).toLocaleDateString('en-GB', options);
    }

    handleBackToInbox() {
        this[NavigationMixin.Navigate]({
            type: 'comm__namedPage',
            attributes: {
                name: 'Home' // Update this to match your inbox page name
            }
        });
    }
}