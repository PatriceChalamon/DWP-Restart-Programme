/**
 * Component Name: Gov UK Summary List
 * Derived_From_Frontend_Version:v5.1.0
 * Created by: Yuval Vardi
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
    // Actions Labels and how many rows per section
    @api confirmationActions =[];
    @api sectionRowsCount = 3;

    @track sections;
    @track sectionFields;

    connectedCallback() {
        // this.sections = [];
        // let currentTitle = "";
        // let currentSection = null;

        // // create the section + fields rows from the collections given in flow
        // for (let i = 0; i < this.confirmationLabels.length; i++) {
        //     // sets the sections based on number of rows/fields per section
        //     if (i % this.sectionRowsCount === 0) {
        //         // sets the title for the section based on the first value in group
        //         currentTitle = this.confirmationValues[i];
        //         currentSection = { 
        //             id: this.uuidv4(), 
        //             title: this.sectionName ? this.sectionName : currentTitle, 
        //             fields: [] 
        //         };
        //         this.sections.push(currentSection);
        //     } else {
        //         if (currentSection) {
        //             currentSection.fields.push({
        //                 key: this.confirmationLabels[i],
        //                 label: this.confirmationLabels[i],
        //                 value: this.confirmationValues[i],
        //                 destination : this.confirmationDestinations[i],
        //                 action: this.confirmationActions[0] ? this.confirmationActions[0]:'Change'
        //             });
        //         }
        //     }
        // }

        // Summary list
        this.sectionFields = [];
        for(var index = 0; index < this.confirmationLabels.length; index++) {
           
            let sectionField = {};
            sectionField.key = index;
            sectionField.label = this.confirmationLabels[index];
            sectionField.value = this.confirmationValues[index];
            sectionField.destination = this.confirmationDestinations[index];
            sectionField.action = this.confirmationActions[0] ? this.confirmationActions[0]:'Change';
            this.sectionFields.push(sectionField);
        }
    }
    // Generate Unique Id
    uuidv4() {
        return "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c =>
          (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16)
        );
      }
    renderedCallback() {
        //insert the instructions HTML
        if(this.instructionsHTML) {
           
            const htmlElements = this.template.querySelectorAll(".html-element");
            if(htmlElements.length) {
                htmlElements.forEach(htmlElement => {
                    htmlElement.innerHTML = this.instructionsHTML;
                });
            }
            // const htmlElement = this.template.querySelector(".html-element");
            // if(htmlElement) {
            //     htmlElement.innerHTML = this.instructionsHTML;
            //     //console.log(`done it`);
            // }
        }
    }

    handleChange(event) {

        this.destination = event.target.getAttribute('data-destination');

        //console.log(`processing handleChange event for ${this.destination}`);
       
        //this.dispatchEvent(new FlowAttributeChangeEvent('outputValue', this.destination));

        if (this.availableActions.find(action => action === 'NEXT')) {
            //console.log(`sending next event to flow engine. - handleChange `);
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