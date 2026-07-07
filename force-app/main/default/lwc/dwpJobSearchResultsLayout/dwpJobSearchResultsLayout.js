import { LightningElement, wire, track } from 'lwc';
import { CurrentPageReference, NavigationMixin } from 'lightning/navigation';
import searchJobs from '@salesforce/apex/JobSearchController.searchJobs';

export default class DwpJobSearchResultsLayout extends NavigationMixin(LightningElement) {

    // URL state
    @track role = '';
    @track location = '';

    // Filter state
    @track selectedWorkingPatterns = [];
    @track selectedContractTypes = [];
    @track selectedSalaryRanges = [];
    disabilityConfidentOnly = false;
    postingDateFilter = '';
    sortOrder = 'relevant';

    // Pagination
    currentPage = 1;
    pageSize = 10;

    // UI state
    isLoading = false;
    isLoaded = false;
    filtersVisible = true;
    workingPatternOpen = true;
    postingDateOpen = false;
    salaryRangeOpen = false;
    contractTypeOpen = false;
    disabilityOpen = false;

    // Results
    @track jobs = [];
    @track totalCount = 0;

    // Filter options
    @track workingPatternOptions = [
        { id: 'wp-remote',  value: 'Remote',  label: 'Remote',  checked: false },
        { id: 'wp-onsite',  value: 'On-site', label: 'On-site', checked: false },
        { id: 'wp-hybrid',  value: 'Hybrid',  label: 'Hybrid',  checked: false }
    ];

    @track salaryRangeOptions = [
        { id: 'sr-10k',   value: '0-10000',       label: 'Up to £10,000',      checked: false },
        { id: 'sr-30k',   value: '10000-30000',    label: '£10,000 - £30,000',  checked: false },
        { id: 'sr-60k',   value: '30000-60000',    label: '£30,000 - £60,000',  checked: false },
        { id: 'sr-80k',   value: '60000-80000',    label: '£60,000 - £80,000',  checked: false },
        { id: 'sr-100k',  value: '80000-100000',   label: '£80,000 - £100,000', checked: false },
        { id: 'sr-over',  value: '100000-9999999', label: 'Over £100,000',      checked: false }
    ];

    @track contractTypeOptions = [
        { id: 'ct-perm',   value: 'Permanent',      label: 'Permanent',      checked: false },
        { id: 'ct-temp',   value: 'Temporary',      label: 'Temporary',      checked: false },
        { id: 'ct-cont',   value: 'Contract',       label: 'Contract',       checked: false },
        { id: 'ct-app',    value: 'Apprenticeship', label: 'Apprenticeship', checked: false }
    ];

    @track postingDateOptions = [
        { id: 'pd-any',       value: '',          label: 'Any time',       checked: true  },
        { id: 'pd-yesterday', value: 'yesterday', label: 'Since yesterday',checked: false },
        { id: 'pd-3days',     value: '3days',     label: 'Last 3 days',    checked: false },
        { id: 'pd-7days',     value: '7days',     label: 'Last 7 days',    checked: false },
        { id: 'pd-14days',    value: '14days',    label: 'Last 14 days',   checked: false }
    ];

    // Read URL params — single source of truth for triggering a search
    @wire(CurrentPageReference)
    handlePageRef(pageRef) {
        const newRole     = (pageRef && pageRef.state && pageRef.state.role)     || '';
        const newLocation = (pageRef && pageRef.state && pageRef.state.location) || '';
        // Always load on first call (isLoaded=false) or when params change
        if (!this.isLoaded || newRole !== this.role || newLocation !== this.location) {
            this.role        = newRole;
            this.location    = newLocation;
            this.currentPage = 1;
            this.loadResults();
        }
    }

    loadResults() {
        this.isLoading = true;
        searchJobs({
            role:                    this.role,
            location:                this.location,
            workingPatterns:         this.selectedWorkingPatterns,
            contractTypes:           this.selectedContractTypes,
            salaryRanges:            this.selectedSalaryRanges,
            postingDateFilter:       this.postingDateFilter,
            disabilityConfidentOnly: this.disabilityConfidentOnly,
            sortOrder:               this.sortOrder,
            pageNumber:              this.currentPage,
            pageSize:                this.pageSize
        })
        .then(result => {
            this.totalCount = result.totalCount;
            this.jobs = result.jobs.map(j => ({
                ...j,
                formattedDate: j.postingDate
                    ? new Date(j.postingDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
                    : '',
                formattedSalary: j.salaryRange
                    ? '£' + Number(j.salaryRange).toLocaleString('en-GB')
                    : null
            }));
            this.isLoading = false;
            this.isLoaded  = true;
        })
        .catch(error => {
            console.error('JobSearch error', JSON.stringify(error));
            this.isLoading = false;
            this.isLoaded  = true;
        });
    }

    // ── Getters ──

    get resultHeading() {
        return `${this.totalCount} ${this.searchSummary}`;
    }

    get searchSummary() {
        if (this.role && this.location) return `${this.role} jobs in ${this.location}`;
        if (this.role)                  return `${this.role} jobs`;
        if (this.location)              return `jobs in ${this.location}`;
        return 'jobs found';
    }

    get hasResults()       { return this.jobs && this.jobs.length > 0; }
    get totalPages()       { return Math.max(1, Math.ceil(this.totalCount / this.pageSize)); }
    get hasMultiplePages() { return this.totalPages > 1; }
    get hasPrevPage()      { return this.currentPage > 1; }
    get hasNextPage()      { return this.currentPage < this.totalPages; }
    get showingFrom()      { return ((this.currentPage - 1) * this.pageSize) + 1; }
    get showingTo()        { return Math.min(this.currentPage * this.pageSize, this.totalCount); }

    get isPageSize10() { return this.pageSize === 10; }
    get isPageSize25() { return this.pageSize === 25; }
    get isPageSize50() { return this.pageSize === 50; }

    get hideFiltersLabel()        { return this.filtersVisible ? '◄ Hide filters' : '► Show filters'; }
    get filtersClass()            { return this.filtersVisible ? 'dwp-results__filters' : 'dwp-results__filters dwp-results__filters--collapsed'; }

    get workingPatternChevron() { return this.workingPatternOpen ? '▲' : '▼'; }
    get postingDateChevron()    { return this.postingDateOpen    ? '▲' : '▼'; }
    get salaryRangeChevron()    { return this.salaryRangeOpen    ? '▲' : '▼'; }
    get contractTypeChevron()   { return this.contractTypeOpen   ? '▲' : '▼'; }
    get disabilityChevron()     { return this.disabilityOpen     ? '▲' : '▼'; }

    // ── Filter toggles ──

    toggleFilters()        { this.filtersVisible     = !this.filtersVisible; }
    toggleWorkingPattern() { this.workingPatternOpen = !this.workingPatternOpen; }
    togglePostingDate()    { this.postingDateOpen    = !this.postingDateOpen; }
    toggleSalaryRange()    { this.salaryRangeOpen    = !this.salaryRangeOpen; }
    toggleContractType()   { this.contractTypeOpen   = !this.contractTypeOpen; }
    toggleDisability()     { this.disabilityOpen     = !this.disabilityOpen; }

    // ── Filter change handlers ──

    handleWorkingPatternChange(event) {
        const val = event.target.value;
        this.workingPatternOptions = this.workingPatternOptions.map(o =>
            o.value === val ? { ...o, checked: event.target.checked } : o
        );
        this.selectedWorkingPatterns = this.workingPatternOptions
            .filter(o => o.checked).map(o => o.value);
    }

    handleContractTypeChange(event) {
        const val = event.target.value;
        this.contractTypeOptions = this.contractTypeOptions.map(o =>
            o.value === val ? { ...o, checked: event.target.checked } : o
        );
        this.selectedContractTypes = this.contractTypeOptions
            .filter(o => o.checked).map(o => o.value);
    }

    handlePostingDateChange(event) {
        this.postingDateFilter = event.target.value;
        this.postingDateOptions = this.postingDateOptions.map(o =>
            ({ ...o, checked: o.value === this.postingDateFilter })
        );
    }

    handleSalaryRangeChange(event) {
        const val = event.target.value;
        this.salaryRangeOptions = this.salaryRangeOptions.map(o =>
            o.value === val ? { ...o, checked: event.target.checked } : o
        );
        this.selectedSalaryRanges = this.salaryRangeOptions
            .filter(o => o.checked).map(o => o.value);
    }

    handleDisabilityChange(event) {
        this.disabilityConfidentOnly = event.target.checked;
    }

    handleApplyFilters() {
        this.currentPage = 1;
        this.loadResults();
    }

    // ── Pagination ──

    handlePrevPage() {
        if (this.hasPrevPage) { this.currentPage--; this.loadResults(); }
    }

    handleNextPage() {
        if (this.hasNextPage) { this.currentPage++; this.loadResults(); }
    }

    handlePageSizeChange(event) {
        this.pageSize    = parseInt(event.target.value, 10);
        this.currentPage = 1;
        this.loadResults();
    }

    handleSortChange(event) {
        this.sortOrder   = event.target.value;
        this.currentPage = 1;
        this.loadResults();
    }

    // ── Job click ──

    handleJobClick(event) {
        const jobId = event.currentTarget.dataset.id;
        this[NavigationMixin.Navigate]({
            type: 'standard__recordPage',
            attributes: { recordId: jobId, actionName: 'view' }
        });
    }
}
