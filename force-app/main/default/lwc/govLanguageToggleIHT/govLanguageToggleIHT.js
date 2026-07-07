import { LightningElement, wire } from 'lwc';
import { publish, MessageContext } from 'lightning/messageService';
import LANGUAGE_UPDATED_CHANNEL from '@salesforce/messageChannel/Language_Updated__c';
import Id from '@salesforce/user/Id'; //this scoped module imports the current user ID 
import LanguageLocaleKey from '@salesforce/schema/User.LanguageLocaleKey'; 
import { getRecord } from 'lightning/uiRecordApi';
import { updateRecord } from "lightning/uiRecordApi";
import ID_FIELD from "@salesforce/schema/User.Id";
import LANGUAGELOCALE_FIELD from "@salesforce/schema/User.LanguageLocaleKey";

export default class govLanguageToggleIHT extends LightningElement {

    userId = Id;
    userLanguageLocaleKey;

    @wire(getRecord, { recordId: Id, fields: [LanguageLocaleKey] })
    userDetails({ error, data }) {
        if (error) {
            this.error = error;
        } else if (data) {
            if (data.fields.LanguageLocaleKey.value != null) {
                this.userLanguageLocaleKey = data.fields.LanguageLocaleKey.value;
            }
        }
    }
    
    @wire(MessageContext)
    messageContext;
    handleWelsh() {
        //Update user's locale
        const fields = {};

        fields[ID_FIELD.fieldApiName] = this.userId;
        fields[LANGUAGELOCALE_FIELD.fieldApiName] = "cy";

        const recordInput = { fields };
        updateRecord(recordInput).then(() => {});

        // Publish message
        const payload = { 
            language: 'cy'
        };
        publish(this.messageContext, LANGUAGE_UPDATED_CHANNEL, payload);
    }
    handleEnglish() {
        //Update user's locale
        const fields = {};

        fields[ID_FIELD.fieldApiName] = this.userId;
        fields[LANGUAGELOCALE_FIELD.fieldApiName] = "en_US";

        const recordInput = { fields };
        updateRecord(recordInput).then(() => {});

        //Publish message
        const payload = { 
            language: 'en_US'
        };
        publish(this.messageContext, LANGUAGE_UPDATED_CHANNEL, payload);
    }
}