/**
 * Component Name: Gov UK Summary List
 * Derived_From_Frontend_Version:v3.13.1
 * Created by: Simon Cook Updated by Harshpreet Singh Chhabra/Brenda Campbell
 **/
import {LightningElement, api, track} from 'lwc';
import {FlowNavigationNextEvent} from 'lightning/flowSupport';
//import { FlowAttributeChangeEvent } from 'lightning/flowSupport';

export default class GovSummary extends LightningElement {
    @api availableActions = []

    @api title;
    @api sectionName;
    @api instructionsHTML;
    @api destination;
    @api confirmationLabels =[];
    @api confirmationValues =[];
    @api confirmationDestinations =[];
    @api rowActions = [];
    @api selectedAction;


    sectionFields;

    connectedCallback() {
        this.sectionFields = [];
        // create the section fields from the collections
        //console.log("Creating fields")
        for(var index = 0; index < this.confirmationLabels.length; index++) {
            //console.log("Adding new confirmation field");
            var sectionField = {};
            sectionField.key = index;
            sectionField.label = this.confirmationLabels[index];
            sectionField.value = this.confirmationValues[index];
            sectionField.destination = this.confirmationDestinations[index];
            sectionField.actions = this.rowActions;
            this.sectionFields.push(sectionField);
        }
    }

    renderedCallback() {
        //insert the instructions HTML
        if(this.instructionsHTML) {
            //console.log(`setting html instructions`);
            const htmlElement = this.template.querySelector(".html-element");
            if(htmlElement) {
                htmlElement.innerHTML = this.instructionsHTML;
                //console.log(`done it`);
            }

            // setting width for each column
            try {
                // sets defaults values
                let keyColumnsWidth;
                let valueColumnsWidth;
                let actionsColumnsWidth;
              
               
                // set defaults values for width
                keyColumnsWidth = 30;
                valueColumnsWidth = 40;
                actionsColumnsWidth = 30;

                // gaps
                let tablePaddings = 2;

                // sets key column width
                const keyCol = this.template.querySelectorAll('.govuk-summary-list__key');
             
                keyCol.forEach(col => {
                    if(!this.hasActions){
                        keyColumnsWidth = keyColumnsWidth + actionsColumnsWidth / 2;
                    }
                    col.style.width = `${(keyColumnsWidth)-tablePaddings}%`;
                });

                // sets value column width
                const valCol = this.template.querySelectorAll('.govuk-summary-list__value');

                valCol.forEach(col => { 
                    // when no action expand this column width to max
                    if(!this.hasActions){
                        valueColumnsWidth = valueColumnsWidth + actionsColumnsWidth / 2;
                    }
                    col.style.width = `${valueColumnsWidth}%`;
                });
                // sets actions column width
                if(this.hasActions){
                        const actionsCol = this.template.querySelectorAll('.govuk-summary-list__actions');
                        actionsCol.forEach(col => {
                            col.style.width = `${actionsColumnsWidth}%`;
                        });
                }

            } catch (error) {
                console.log('could not update columns width... ', error);
            }
        }
    }

    get hasActions(){
        return this.rowActions.length > 0;
    }
    get hasOneAction(){
        return this.rowActions.length === 1;
    }
    handleChange(event) {

        this.destination = event.target.getAttribute('data-record');
        this.selectedAction = event.target.getAttribute('data-destination');


        console.log(`processing handleChange event for ${this.destination}`);
       
        //this.dispatchEvent(new FlowAttributeChangeEvent('outputValue', this.destination));

        if (this.availableActions.find(action => action === 'NEXT')) {
            const nextNavigationEvent = new FlowNavigationNextEvent(); 
            this.dispatchEvent(nextNavigationEvent);
        }
    }

    handleSend(event) {
        // next flow
        //console.log(`sending next event to flow engine. - handleSend`);
        this.destination = "Default_Screen";
        const nextNavigationEvent = new FlowNavigationNextEvent();
        this.dispatchEvent(nextNavigationEvent);
    }

}