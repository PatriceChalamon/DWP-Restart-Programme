import { track, api, LightningElement, wire } from "lwc";
//import getCurrentUser from '@salesforce/apex/UserInfoController.getCurrentUser';

export default class CustomPreChatForm extends LightningElement {
    /**
    * Deployment configuration data.
    * @type {Object}
    */
   @api prechatAPI;

    @api configuration = {};
    @api bShowEmergencyCheck;
    @api bShowEmergencyDivert;
    @api bShowWelcomeMessage;
    @api bShowUserDetailsPage;
    @api bSubmitButtonDisabled;
    @api bShowAbout;
    @api bShowAboutButton;

    bConfirmEmergencyCheckFlag = false;
    bConfirmEmergencyDivertFlag = false;
    bConfirmWelcomeMsgFlag = false;
    bConfirmUserDetailsPageFlag = false;
    bAuthenticatedFlag = false;
    bEnableSubmit = false;
    sEmail = "";
    sUserName = "";
    sIPAddress = "";

    // do we need ...
    startConversationLabel;


    // Control which user interface page is displayed
    get bShowEmergencyCheck() {
        return !this.bConfirmEmergencyCheckFlag;
    }
    get bShowEmergencyDivert() {
        return this.bConfirmEmergencyDivertFlag;
    }
    get bShowWelcomeMessage() {
        return this.bConfirmWelcomeMsgFlag;
    }
    get bShowUserDetailsPage() {
        return this.bConfirmUserDetailsPageFlag;
    }
    get isAuthenticated() {
        return this.bAuthenticatedFlag;
    }
    get userName() {
        return this.sUserName
    }
    get userEmail() {
        return this.sEmail
    }
    get userIPAddress()
    {
        return this.sIPAddress;
    }
    get bSubmitButtonDisabled() {
        return !this.bEnableSubmit;
    }

    get prechatForm() {
        const forms = this.configuration.forms || [];
        return forms.find(form => form.formType === "PreChat") || {};
    }

    get prechatFormFields() {
        return this.prechatForm.formFields || [];
    }

    /**
    * Returns pre-chat form fields sorted by their display order.
    * @type {Object[]}
    */
    get fields() {
        let fields =  JSON.parse(JSON.stringify(this.prechatFormFields));
        this.addChoiceListValues(fields);
        return fields.sort((fieldA, fieldB) => fieldA.order - fieldB.order);
    }

    connectedCallback() {

        this.bShowAbout = false;
        this.bShowAboutButton = true;

        this.getUserIpAddress();
        
        this.startConversationLabel = "Start Conversation";

        /* Future use case: Authenticated portal userId */

    }

    /**
    * Handlers for the user interface
    */
    onEmergencyClick() {
        this.bConfirmEmergencyCheckFlag = true;
        this.bConfirmEmergencyDivertFlag = true;
    }
    onNonEmergencyClick() {
        this.bConfirmEmergencyCheckFlag = true;
        this.bConfirmEmergencyDivertFlag = false;
        this.bConfirmWelcomeMsgFlag = true;
    }
    onBypassEmergencyClick() {
        this.bConfirmEmergencyCheckFlag = true;
        this.bConfirmEmergencyDivertFlag = false;
        this.bConfirmWelcomeMsgFlag = true;
    }
    onProceedToUserDetailsClick(){
        this.bConfirmEmergencyCheckFlag = true;
        this.bConfirmEmergencyDivertFlag = false;
        this.bConfirmWelcomeMsgFlag = false;
        this.bConfirmUserDetailsPageFlag = true;
    }
    onShowAboutClick() {
        this.bShowAbout = true;
        this.bShowAboutButton = false;
    }
    onCancelAboutClick() {
        this.bShowAbout = false;
        this.bShowAboutButton = true;
    }

    /**
    * Adds values to choiceList (dropdown) fields.
    */
    addChoiceListValues(fields) {
        for (let field of fields) {
            if (field.type === "ChoiceList") {
                const valueList = this.configuration.choiceListConfig.choiceList.find(list => list.choiceListId === field.choiceListId) || {};
                field.choiceListValues = valueList.choiceListValues || [];
            }
        }
    }

    validateEmail(value) {
        // Strict RFC 5322–style regex (simplified)
        const strictPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        return strictPattern.test(value);
    }

    validatePhone(value) {
        const strictPattern = /^[0-9]+$/;
        return strictPattern.test(value);
    }

    handlePreChatFieldChange(event)
    {
        var bName = false;
        var bEmail = false;
        var bPhone = false;
        var bValidationFailed = false;

        // These are the field changes. We aren't bother about the values, we just need to make sure that the Name and Email/Phone fields are populated.
        const fieldName = event.target.name;
        const fieldValue = event.target.value;
        
        // Loop through the three fields...
        this.template.querySelectorAll("c-custom-pre-chat-form-field").forEach(formField => {
            switch (formField.name ) {
                case "Email":
                    if ( formField.value.length > 0 ) {
                        bEmail = true;
                        if ( !this.validateEmail(formField.value) ) bValidationFailed = true;
                    }
                    break;
                case "Phone":
                    if ( formField.value.length > 0 ) {
                        bPhone = true;
                        if ( !this.validatePhone(formField.value) ) bValidationFailed = true;
                    }
                    break;
                case "Name":
                    if ( formField.value.length > 0 ) bName = true;
                    break;
                default:
                    break;
            }
        });
        this.bEnableSubmit = bName && ( bEmail || bPhone ) && !bValidationFailed;

    }
    handlePreChatFieldBlur(event) 
    {
        /*
        const { fieldName, fieldValue } = event.detail;
        console.log('DEBUG: customPreChatForm: handlePreChatFieldBlur: fieldName=' + fieldName + ', fieldValue=' + fieldValue);
        */
    }

    /**
    * Iterates over and validates each form field. Returns true if all the fields are valid.
    * @type {boolean}
    */
    isValid() {
        let isFormValid = true;
        this.template.querySelectorAll("c-custom-pre-chat-form-field").forEach(formField => {
            if (!formField.reportValidity()) {
                isFormValid = false;
            }
        });
        return isFormValid;
    }

    /**
    * Gathers and submits pre-chat data to the app on start-conversation-button click.
    * @type {boolean}
    */
    onStartConversationClick() {
        const prechatData = {};

        this.setHiddenFields();

        if (this.isValid()) {
            this.template.querySelectorAll("c-custom-pre-chat-form-field").forEach(formField => {
                prechatData[formField.name] = String(formField.value);
            });

            this.bEnableSubmit = false;

            this.dispatchEvent(new CustomEvent(
                "prechatsubmit",
                {
                    detail: { value: prechatData }
                }
            ));
        }
    }

    async getUserIpAddress() {
        try {
            const response = await fetch('https://api.ipify.org?format=json');
            if (!response.ok) {
                throw new Error('Network response from IP lookup failed');
            }
            const data = await response.json();
            this.sIPAddress = data.ip;
            console.log('User IP Address:', this.sIPAddress);
            return data.ip; // Return the user's IP address
        } catch (error) {
            console.error('Error fetching IP address:', error);
            return null; // Return null in case of error
        }
    }

    setHiddenFields() {
        // Poll until bootstrap is available
        const checkBootstrap = () => {
            if (window.parent.embeddedservice_bootstrap &&
                window.parent.embeddedservice_bootstrap.prechatAPI &&
                typeof window.parent.embeddedservice_bootstrap.prechatAPI.setHiddenPrechatFields === "function") {
                
                // Set your hidden prechat fields here
                window.parent.embeddedservice_bootstrap.prechatAPI.setHiddenPrechatFields({
                    inputUserPortalId : '',
                    inputUserIPAddress : this.sIPAddress
                });
            } else {
                // Retry after 500ms until component is ready
                setTimeout(checkBootstrap, 500);
            }
        };

        checkBootstrap();
    }


}