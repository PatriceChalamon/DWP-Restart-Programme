import {LightningElement, api, track, wire} from 'lwc';
import { subscribe, MessageContext } from 'lightning/messageService';
import LANGUAGE_UPDATED_CHANNEL from '@salesforce/messageChannel/Language_Updated__c';
import LANG from "@salesforce/i18n/lang";

export default class GovFooterIHT extends LightningElement {

    ang = LANG;
    englishSelected;
    welshSelected;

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

        if (message.language == "cy"){
            this.welshSelected = true;
            this.englishSelected = false;
        }else{
            this.welshSelected = false;
            this.englishSelected = true;
        }
    }
    connectedCallback() {
        this.subscribeToMessageChannel();

        if (this.lang == "cy"){
            this.welshSelected = true;
            this.englishSelected = false;
        }else{
            this.welshSelected = false;
            this.englishSelected = true;
        }
    }


}