import {LightningElement, api, track, wire} from 'lwc';
import { FlowNavigationBackEvent, FlowNavigationNextEvent, FlowNavigationFinishEvent } from 'lightning/flowSupport';
import { MessageContext, publish, subscribe, unsubscribe } from 'lightning/messageService';
import REGISTER_MC from '@salesforce/messageChannel/uxgovuk__registrationMessage__c';
import UNREGISTER_MC from '@salesforce/messageChannel/uxgovuk__unregistrationMessage__c';
import VALIDATE_MC from '@salesforce/messageChannel/uxgovuk__validateMessage__c';
import VALIDATION_STATE_MC from '@salesforce/messageChannel/uxgovuk__validationStateMessage__c';

export default class GovNavigationButtonsIHT extends LightningElement {
    @api availableActions = [];

    @wire(MessageContext) messageContext;
    registrationSubscription;
    unRegistrationSubscription;
    validationStateSubscription;

    @api buttonLabelsString;
    @api buttonActionsString;
    @api buttonVariantsString;
    @api buttonAlignmentsString;
    @api action;
    @api fieldId = 'NavigationButtons';
    @api useFlowStyling;
    @api fullWidth = false;

    @track leftButtons = [];
    @track centerButtons = [];
    @track rightButtons = [];

    components = [];
    _validationTimer = null;

    connectedCallback() {
        this.subscribeMCs();
    }

    _rendering;
    async renderedCallback() {
        if(this._rendering) {
            return;
        }
        this._rendering = true;

        if(!this.buttonActionsString ||
            !this.buttonLabelsString ||
            !this.buttonVariantsString ||
            !this.buttonAlignmentsString) {
            return;
        }

        const buttonAlignments = this.buttonAlignmentsString.split(',');
        const buttonLabels = this.buttonLabelsString.split(',');
        const buttonActions = this.buttonActionsString.split(',');
        const buttonVariant = this.buttonVariantsString.split(',');

        this.leftButtons = [];
        this.centerButtons = [];
        this.rightButtons = [];

        for(let i=0; i<buttonAlignments.length; i++) {
            let button = {};
            button.key = i;
            button.label = buttonLabels[i];
            button.action = buttonActions[i];
            button.variant = buttonVariant[i];

            if(button.variant.toUpperCase() === 'BRAND') {
                button.class = 'govuk-button govuk-!-margin-1';
            } else if(button.variant.toUpperCase() === 'SECONDARY') {
                button.class = 'govuk-button govuk-button--secondary govuk-!-margin-1';
            } else if(button.variant.toUpperCase() === 'WARNING') {
                button.class = 'govuk-button govuk-button--warning govuk-!-margin-1';
            } else if(button.variant.toUpperCase() === 'DISABLED'){
                button.class = 'govuk-button govuk-button--disabled govuk-!-margin-1';
            } else {
                button.class = 'govuk-button govuk-!-margin-1';
            }
            if(buttonAlignments[i].toUpperCase() === 'LEFT') {
                this.leftButtons.push(button);
            } else if(buttonAlignments[i].toUpperCase() === 'CENTER') {
                this.centerButtons.push(button);
            } else {
                this.rightButtons.push(button);
            }
        }
        await Promise.resolve();
        this._rendering = false;
    }

    disconnectedCallback() {
        this.unsubscribeMCs();
        if (this._validationTimer) {
            clearTimeout(this._validationTimer);
        }
    }

    get containerWidthClass() {
        return (this.fullWidth) ? "" : "govuk-grid-column-two-thirds";
    }

    handleClick(event) {
        this.action = event.target.getAttribute('data-action').toUpperCase();

        if ((this.action === 'NEXT' || this.action === 'FINISH') && this.components.length > 0) {
            // Reset all components to invalid+unresponded before validating
            this.components.forEach(component => {
                component.isValid = false;
                component.responded = false;
            });
            publish(this.messageContext, VALIDATE_MC, { componentId: this.fieldId });

            // Fallback: after 400ms navigate if no responded component is invalid
            if (this._validationTimer) { clearTimeout(this._validationTimer); }
            this._validationTimer = setTimeout(() => {
                this._validationTimer = null;
                const respondedInvalid = this.components.filter(c => c.responded && !c.isValid);
                if (respondedInvalid.length === 0) {
                    this._doNavigate();
                }
            }, 400);

        } else if (this.action === 'NEXT' && this.availableActions.find(action => action === 'NEXT')) {
            const navigateEvent = new FlowNavigationNextEvent();
            this.dispatchEvent(navigateEvent);
        } else if (this.action === 'FINISH' && this.availableActions.find(action => action === 'FINISH')) {
            const navigateEvent = new FlowNavigationFinishEvent();
            this.dispatchEvent(navigateEvent);
            this.clearSessionStorage();
        } else if (this.action === 'CANCEL' && this.availableActions.find(action => action === 'NEXT')) {
            const navigateEvent = new FlowNavigationNextEvent();
            this.dispatchEvent(navigateEvent);
        } else if (this.action === 'CANCEL' && this.availableActions.find(action => action === 'FINISH')) {
            const navigateEvent = new FlowNavigationFinishEvent();
            this.clearSessionStorage();
            this.dispatchEvent(navigateEvent);
        } else if (this.action === 'BACK' && this.availableActions.find(action => action === 'BACK')) {
            const navigateEvent = new FlowNavigationBackEvent();
            this.dispatchEvent(navigateEvent);
        } else {
            if (this.components.length > 0) {
                this.components.forEach(component => {
                    component.isValid = false;
                    component.responded = false;
                });
                publish(this.messageContext, VALIDATE_MC, { componentId: this.fieldId });
            }
        }
    }

    _doNavigate() {
        if (this.action === 'NEXT' && this.availableActions.find(action => action === 'NEXT')) {
            this.dispatchEvent(new FlowNavigationNextEvent());
        } else if (this.action === 'NEXT' && this.availableActions.find(action => action === 'BACK')) {
            // Screen revisited via back-nav — NEXT is stripped; go back to re-enter from task list
            this.dispatchEvent(new FlowNavigationBackEvent());
        } else if (this.action === 'FINISH' && this.availableActions.find(action => action === 'FINISH')) {
            this.dispatchEvent(new FlowNavigationFinishEvent());
        } else if (this.availableActions.find(action => action === 'NEXT')) {
            this.dispatchEvent(new FlowNavigationNextEvent());
        } else if (this.availableActions.find(action => action === 'FINISH')) {
            this.dispatchEvent(new FlowNavigationFinishEvent());
        }
    }

    subscribeMCs() {
        if (this.registrationSubscription) { return; }
        this.registrationSubscription = subscribe(this.messageContext, REGISTER_MC, (message) => {
            this.handleRegistrationMessage(message);
        });
        if (this.unRegistrationSubscription) { return; }
        this.unRegistrationSubscription = subscribe(this.messageContext, UNREGISTER_MC, (message) => {
            this.handleUnRegistrationMessage(message);
        });
        if (this.validationStateSubscription) { return; }
        this.validationStateSubscription = subscribe(this.messageContext, VALIDATION_STATE_MC, (message) => {
            this.handleValidationUpdate(message);
        });
    }

    unsubscribeMCs() {
        unsubscribe(this.registrationSubscription);
        this.registrationSubscription = null;
        unsubscribe(this.unRegistrationSubscription);
        this.unRegistrationSubscription = null;
        unsubscribe(this.validationStateSubscription);
        this.validationStateSubscription = null;
    }

    handleRegistrationMessage(message) {
        const component = { id: message.componentId, isValid: true, responded: false };
        this.components.push(component);
    }

    handleUnRegistrationMessage(message) {
        for (let i = 0; i < this.components.length; i++) {
            if (this.components[i].id === message.componentId) {
                this.components.splice(i, 1);
                break;
            }
        }
    }

    handleValidationUpdate(message) {
        const component = this.components.find(c => c.id === message.componentId);
        if (component) {
            component.isValid = message.isValid;
            component.responded = true;
        }

        // Remove any ghost entries with no id
        this.components = this.components.filter(c => c.id !== undefined);

        const respondedInvalid = this.components.filter(c => c.responded && !c.isValid);
        const unresponded = this.components.filter(c => !c.responded);

        if (respondedInvalid.length > 0) {
            // At least one component explicitly invalid — cancel timer, stay on screen
            if (this._validationTimer) { clearTimeout(this._validationTimer); this._validationTimer = null; }
        } else if (unresponded.length === 0) {
            // All components responded and all valid — navigate immediately
            if (this._validationTimer) { clearTimeout(this._validationTimer); this._validationTimer = null; }
            this._doNavigate();
        }
        // If there are unresponded but none invalid yet, let the timer handle it
    }

    clearSessionStorage() {
        sessionStorage.clear();
    }
}
