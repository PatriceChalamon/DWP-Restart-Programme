import { LightningElement, api, track, wire } from "lwc";
import { FlowAttributeChangeEvent } from 'lightning/flowSupport';
import { subscribe, MessageContext } from 'lightning/messageService';
import LANGUAGE_UPDATED_CHANNEL from '@salesforce/messageChannel/Language_Updated__c';

export default class GovLanguageFlowReactorIHT extends LightningElement {
    @track value = "english";

    @api
    get outputValue() {
      return this.value;
    } 

    subscription = null;

    @wire(MessageContext)
    messageContext;
    subscribeToMessageChannel() {
      this.subscription = subscribe(
        this.messageContext,
        LANGUAGE_UPDATED_CHANNEL,
        (message) => this.handleMessage(message)
      );
    }
    handleMessage(message) {
        this.value = message.language;
        this.dispatchEvent(new FlowAttributeChangeEvent('outputValue', this.value)); 
    }
    connectedCallback() {
      this.subscribeToMessageChannel();
    }

}