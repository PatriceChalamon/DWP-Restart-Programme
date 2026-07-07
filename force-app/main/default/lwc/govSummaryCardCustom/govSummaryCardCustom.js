/**
 * Component Name: Gov UK Summary List
 * Derived_From_Frontend_Version:v5.1.0
 * Created by: Yuval Vardi
 **/
import { LightningElement, api, track } from 'lwc';
import { FlowNavigationNextEvent } from 'lightning/flowSupport';
import { FlowAttributeChangeEvent } from 'lightning/flowSupport';
import CARD from './templates/govSummaryCard.html';
import MULTI_CARDS from './templates/govSummaryCards.html';

export default class GovSummaryCardCustom extends LightningElement {
    @api availableActions = [];
   
    @api isMultiCard;
    @api cardTitle;
 
    @api instructionsHTML;

    @api rowsIds;
    @api selectedRowIndex;

    @api rowLabels =[];
    @api rowValues =[];

    @api headerActions = [];
    @api rowActions = [];
    @api selectedAction;

    @api columnsWidth = [];
    @track sectionFields;
    @track sections;

    connectedCallback() {
        if(this.isMultiCard){
            this.sections = this.setMultiCardsData();
        }
        else {
            this.sectionFields = this.setCardData();
        }
    }
    countUniqueLabels(collection){
        let unique = new Set();
        collection.forEach(el =>{
            unique.add(el);
        });
        return unique.size;
    }
    // Sets data for one card with all records grouped inside it
    setCardData(){
        // Summary list / Summary Card
        let sectionFields = [];
        const uniqueLabelsCount = this.countUniqueLabels(this.rowLabels);
        
        for(let index = 0; index < this.rowLabels.length; index++) {
            
            let sectionField = {};
            sectionField.key = index;
            sectionField.label = this.rowLabels[index];
            sectionField.value = this.rowValues[index];
            sectionField.actions = this.rowActions;
            // Make sure card Id is still passed to each row relatively
            const groupIndex = Math.floor(index / uniqueLabelsCount);
            sectionField.parentId = this.rowsIds[groupIndex];
            
            sectionFields.push(sectionField);
        }
        return sectionFields;
    }
    // Sets data for multiple cards - card per record Id
    setMultiCardsData(){
        let sections = [];
        let currentSection = null;
       
        const uniqueLabelsCount = this.countUniqueLabels(this.rowLabels);
        // create the section + fields rows from the collections given in flow
        for (let i = 0; i < this.rowLabels.length; i++) {
            const groupIndex = Math.floor(i / uniqueLabelsCount);
            // create a card per record Id
            if (i % uniqueLabelsCount === 0) {
                currentSection = { 
                    id: this.rowsIds[groupIndex], 
                    title: this.cardTitle, 
                    fields: [] 
                };
                sections.push(currentSection);
            } 
            // Sets line items per card section
            if (currentSection) {
                sections[groupIndex].fields.push({
                    key: this.rowLabels[i],
                    label: this.rowLabels[i],
                    value: this.rowValues[i],
                    actions: this.rowActions.length ? this.rowActions : ACTIONS,
                    parentId : this.rowsIds[groupIndex]
                });
                
            }
            
        }
        return sections;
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
            // setting width for each column
            try {
                // sets defaults values
                let keyColumnsWidth = this.columnsWidth[0] ? this.columnsWidth[0]:30;
                let valueColumnsWidth = this.columnsWidth[1] ? this.columnsWidth[1]:50;
                let actionsColumnsWidth = this.columnsWidth[2] ? this.columnsWidth[2]:50;
                // Width Check
                let sumWidth = [keyColumnsWidth,valueColumnsWidth, actionsColumnsWidth ].reduce((a, b) => a + b, 0);
              
                if(sumWidth !== 100){
                    // set defaults values for width
                    keyColumnsWidth = 30;
                    valueColumnsWidth = 40;
                    actionsColumnsWidth = 30;
                }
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

    get hasHeaderActions(){
        return this.headerActions && this.headerActions.length > 0;
    }
    get cardActions(){
        return this.headerActions;
    }
    get hasActions(){
        return this.rowActions.length > 0;
    }
    get hasOneAction(){
        return this.rowActions.length === 1;
    }
    handleChange(event) {

        this.selectedAction = event.target.getAttribute('data-destination');
        this.selectedRowIndex = event.target.getAttribute('data-record');

        console.log(`processing handleChange event for ${this.selectedAction}`);
        console.log(`processing handleChange event for selectedRowIndex: ${this.selectedRowIndex}`);
       
      
        if (this.availableActions.find(action => action === 'NEXT')) {
            //console.log(`sending next event to flow engine. - handleChange `);
            const nextNavigationEvent = new FlowNavigationNextEvent();
            this.dispatchEvent(nextNavigationEvent);
        }

        this.dispatchEvent(new FlowAttributeChangeEvent('selectedRowIndex', this.selectedRowIndex));
        this.dispatchEvent(new FlowAttributeChangeEvent('selectedAction', this.selectedAction));

    }

    handleSend(event) {
        // next flow
        //console.log(`sending next event to flow engine. - handleSend`);
        this.selectedAction = "Default_Screen";
        const nextNavigationEvent = new FlowNavigationNextEvent();
        this.dispatchEvent(nextNavigationEvent);
    }

    render(){
        return this.isMultiCard ? MULTI_CARDS : CARD;
    }
      
}