import { LightningElement, wire, api } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';
import getTasksForAccount from '@salesforce/apex/TaskListController.getTasksForAccount';

export default class HmrcTaskList extends NavigationMixin(LightningElement) {
    @api recordId = '001J900000Q9QL3IAN'; 
    
    tasks;
    error;
    
    totalCount = 0;
    completedCount = 0;

    @wire(getTasksForAccount, { accountId: '$recordId' })
    wiredTasks({ error, data }) {
        if (data) {
            // 1. Calculate counts
            this.totalCount = data.length;
            this.completedCount = data.filter(task => task.Status === 'Completed').length;

            // 2. Map data for display
            let processedTasks = data.map(record => {
                return {
                    ...record,
                    FormattedDate: this.formatDate(record.ActivityDate),
                    StatusClass: this.getStatusClass(record.Status)
                };
            });

            // 3. SORTING LOGIC: Move 'Not Started' to the top
            // Since the Apex query already sorts by Date, this sort is "stable",
            // meaning tasks with the same status will stay ordered by date.
            processedTasks.sort((a, b) => {
                const priorityA = this.getTaskPriority(a.Status);
                const priorityB = this.getTaskPriority(b.Status);
                return priorityA - priorityB; // Low numbers (1) go to the top
            });

            this.tasks = processedTasks;
            this.error = undefined;
        } else if (error) {
            this.error = error;
            this.tasks = undefined;
        }
    }
    
    /**
     * Helper to define the sort order
     */
    getTaskPriority(status) {
        switch(status) {
            case 'Not Started': return 1;            // Top Priority
            case 'Waiting on someone else': return 2; 
            case 'In Progress': return 3;
            case 'Deferred': return 4;
            case 'Completed': return 5;              // Bottom Priority
            default: return 99;
        }
    }

    navigateToTaskDetail(event) {
        event.preventDefault();
        const taskId = event.currentTarget.dataset.id;

        this[NavigationMixin.Navigate]({
            type: 'standard__recordPage',
            attributes: {
                recordId: taskId,
                objectApiName: 'Task',
                actionName: 'view'
            }
        });
    }

    formatDate(dateString) {
        if (!dateString) return '';
        const options = { day: 'numeric', month: 'short', year: 'numeric' };
        return new Intl.DateTimeFormat('en-GB', options).format(new Date(dateString));
    }

    getStatusClass(status) {
        const baseClass = 'govuk-tag';
        switch (status) {
            case 'Not Started': return `${baseClass} govuk-tag--yellow`;
            case 'In Progress': return `${baseClass} govuk-tag--grey`;
            case 'Completed': return `${baseClass} govuk-tag--green`;
            case 'Deferred': return `${baseClass} govuk-tag--red`;
            default: return `${baseClass} govuk-tag--grey`;
        }
    }
}