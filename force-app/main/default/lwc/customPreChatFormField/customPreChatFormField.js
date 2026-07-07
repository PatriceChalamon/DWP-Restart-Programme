import { track, api, LightningElement } from "lwc";

export default class CustomPreChatFormField extends LightningElement {
    choiceListDefaultValue;

    @api fieldError;
    emailValue = '';
    phoneValue = '';
    
    /**
    * Form field data.
    * @type {Object}
    */
    @api fieldInfo = {
    };

    @api 
    get cssClass() {
        switch (this.fieldInfo.name) {
            case "Name":
                return "slds-input custom-input-name";
            case "Phone":
                return "slds-input custom-input-phone";
            case "Email":
                return "slds-input custom-input-email";
            default:
                return "";
        }        
    }
    
    @api 
    get additionalText() {
        switch (this.fieldInfo.name) {
            case "Email":
                return "and/or";
            default:
                return "";
        }        
    }
    
    @api 
    get isAdditionalText() {
        switch (this.fieldInfo.name) {
            case "Email":
                return true;
            default:
                return false;
        }        
    }

    @api
    get name() {
        return this.fieldInfo.name;
    }

    @api
    get value() {
        const lightningCmp = this.isTypeChoiceList ? this.template.querySelector("lightning-combobox") : this.template.querySelector("lightning-input");
        return this.isTypeCheckbox ? lightningCmp.checked : lightningCmp.value;
    }

    @api
    reportValidity() {
        const lightningCmp = this.isTypeChoiceList ? this.template.querySelector("lightning-combobox") : this.template.querySelector("lightning-input");
        return lightningCmp.reportValidity();
    }

    @api get tooltip() {
        return 'This is the tooltip text for the field.';
    }

    get type() {
        switch (this.fieldInfo.type) {
            case "Phone":
                return "tel";
            case "Text":
            case "Email":
            case "Number":
            case "Checkbox":
            case "ChoiceList":
                return this.fieldInfo.type.toLowerCase();
            default:
                return "text";
        }
    }

    get isTypeCheckbox() {
        return this.type === "Checkbox".toLowerCase();
    }

    get isTypeChoiceList() {
        return this.type === "ChoiceList".toLowerCase();
    }

    /**
    * Formats choiceList options and sets the default value.
    * @type {Array}
    */
    get choiceListOptions() {
        let choiceListOptions = [];
        const choiceListValues = [...this.fieldInfo.choiceListValues];
        choiceListValues.sort((valueA, valueB) => valueA.order - valueB.order);
        for (const listValue of choiceListValues) {
            if (listValue.isDefaultValue) {
                this.choiceListDefaultValue = listValue.choiceListValueName;
            }
            choiceListOptions.push({ label: listValue.label, value: listValue.choiceListValueName });
        }
        return choiceListOptions;
    }

    handleFieldChange(event) {

        switch (event.target.type) {
            case "tel":
                this.phoneValue = event.target.value;
                this.validatePhone(this.phoneValue);
            break;
            case "email":
                this.emailValue = event.target.value;
                this.validateEmail(this.emailValue);
            break;
            default:
            break;
        }

    }

    validateEmail(value) {
        const hasAt = this.value.includes('@');
        const hasTld = /@[^@\s]+\.[^@\s]{2,}/.test(this.value); // true if there's a dot in the domain part
        if ((value.length > 0) && (hasAt && !hasTld)) {
            this.fieldError = 'Enter a valid email address, such as name@email.com';
        } else {
            this.fieldError = '';
        }
    }

    validatePhone(value) {
        const strictPattern = /^[0-9]+$/;
        console.log('DEBUG');
        console.log('value=>'+value+'<');
        console.log('strictPattern=' + strictPattern.test(value) );
        if ((value.length > 0) && (!strictPattern.test(value))) {
            this.fieldError = 'Enter a valid phone number';
        } else {
            this.fieldError = '';
        }
        console.log('fieldError=' + this.fieldError);
    }

}