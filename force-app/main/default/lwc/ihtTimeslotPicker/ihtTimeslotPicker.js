import { LightningElement, api, track } from 'lwc';
import getAvailableSlots from '@salesforce/apex/IHTTimeslotPickerController.getAvailableSlots';

const TIME_FMT  = { hour: '2-digit', minute: '2-digit', hour12: false };
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MON_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December'];

function toDateKey(d) {
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}

function startOfWeek(d) {
    const day = new Date(d);
    const dow = day.getDay(); // 0=Sun
    day.setDate(day.getDate() - dow);
    day.setHours(0, 0, 0, 0);
    return day;
}

function addDays(d, n) {
    const r = new Date(d);
    r.setDate(r.getDate() + n);
    return r;
}

export default class IhtTimeslotPicker extends LightningElement {
    @api workTypeGroupId;
    @api territoryId;
    @api startTime;
    @api endTime;
    @api accountId;
    @api requiredResourceIds;

    @track isLoading = false;
    @track errorMessage = null;
    @track selectedStartTime = null;

    _allSlots   = [];      // raw flat list from Apex
    _slotMap    = new Map(); // dateKey -> [{startTime,endTime}]
    _weekStart  = null;    // Date — Sunday of displayed week
    _minWeek    = null;
    _maxWeek    = null;

    connectedCallback() {
        if (this.workTypeGroupId && this.territoryId && this.startTime && this.endTime) {
            this.loadSlots();
        }
    }

    @api refresh() { this.loadSlots(); }

    // ── Visibility getters ────────────────────────────────────
    get hasError()    { return !this.isLoading && !!this.errorMessage; }
    get showCalendar(){ return !this.isLoading && !this.errorMessage && this._allSlots.length > 0; }
    get isEmpty()     { return !this.isLoading && !this.errorMessage && this._allSlots.length === 0; }

    // ── Week navigation ───────────────────────────────────────
    get isPrevDisabled() {
        if (!this._weekStart || !this._minWeek) return true;
        return this._weekStart <= this._minWeek;
    }

    get isNextDisabled() {
        if (!this._weekStart || !this._maxWeek) return true;
        return addDays(this._weekStart, 6) >= this._maxWeek;
    }

    get weekRangeLabel() {
        if (!this._weekStart) return '';
        const end = addDays(this._weekStart, 6);
        const sm = MON_NAMES[this._weekStart.getMonth()];
        const em = MON_NAMES[end.getMonth()];
        const sy = this._weekStart.getFullYear();
        const ey = end.getFullYear();
        if (sy === ey && sm === em) {
            return `${sm} ${this._weekStart.getDate()} – ${end.getDate()}, ${sy}`;
        }
        if (sy === ey) {
            return `${sm} ${this._weekStart.getDate()} – ${em} ${end.getDate()}, ${sy}`;
        }
        return `${sm} ${this._weekStart.getDate()}, ${sy} – ${em} ${end.getDate()}, ${ey}`;
    }

    // ── Day column headers ────────────────────────────────────
    get weekDays() {
        if (!this._weekStart) return [];
        const todayKey = toDateKey(new Date());
        return Array.from({ length: 7 }, (_, i) => {
            const d = addDays(this._weekStart, i);
            const dateKey = toDateKey(d);
            const isToday = dateKey === todayKey;
            return {
                dateKey,
                dayName:    DAY_NAMES[d.getDay()],
                dayNumber:  d.getDate(),
                headerClass: isToday
                    ? 'govuk-timeslot-picker__col-header govuk-timeslot-picker__col-header--today'
                    : 'govuk-timeslot-picker__col-header',
                ariaLabel: `${DAY_NAMES[d.getDay()]} ${d.getDate()} ${MON_NAMES[d.getMonth()]}`
            };
        });
    }

    // ── Slot rows (one per unique time label across the week) ─
    get slotRows() {
        if (!this._weekStart) return [];

        // Collect all distinct time labels for this week
        const timeLabelSet = new Set();
        for (let i = 0; i < 7; i++) {
            const dateKey = toDateKey(addDays(this._weekStart, i));
            (this._slotMap.get(dateKey) || []).forEach(s => {
                timeLabelSet.add(this._timeLabel(s.startTime));
            });
        }

        const timeLabels = Array.from(timeLabelSet).sort();

        return timeLabels.map(timeLabel => ({
            timeLabel,
            cells: Array.from({ length: 7 }, (_, i) => {
                const d = addDays(this._weekStart, i);
                const dateKey = toDateKey(d);
                const slot = (this._slotMap.get(dateKey) || [])
                    .find(s => this._timeLabel(s.startTime) === timeLabel);
                if (!slot) return { dateKey, hasSlot: false };

                const isSelected = slot.startTime === this.selectedStartTime;
                return {
                    dateKey,
                    hasSlot:     true,
                    startTime:   slot.startTime,
                    endTime:     slot.endTime,
                    displayTime: timeLabel,
                    isSelected:  String(isSelected),
                    ariaLabel:   `${timeLabel} on ${DAY_NAMES[d.getDay()]} ${d.getDate()} ${MON_NAMES[d.getMonth()]}`,
                    buttonClass: isSelected
                        ? 'govuk-timeslot-picker__slot govuk-timeslot-picker__slot--selected'
                        : 'govuk-timeslot-picker__slot'
                };
            })
        }));
    }

    get isWeekEmpty() {
        return this.showCalendar && this.slotRows.length === 0;
    }

    // ── Data loading ──────────────────────────────────────────
    loadSlots() {
        this.isLoading = true;
        this.errorMessage = null;
        this._allSlots = [];
        this._slotMap  = new Map();

        getAvailableSlots({
            workTypeGroupId:     this.workTypeGroupId,
            territoryId:         this.territoryId,
            startTime:           this.startTime,
            endTime:             this.endTime,
            accountId:           this.accountId,
            requiredResourceIds: this.requiredResourceIds ?? []
        })
        .then(slots => {
            this._allSlots = slots;
            slots.forEach(s => {
                const key = s.startTime.substring(0, 10);
                if (!this._slotMap.has(key)) this._slotMap.set(key, []);
                this._slotMap.get(key).push(s);
            });

            // Anchor to the week containing the first available slot
            const firstDate = new Date(slots[0].startTime.substring(0, 10) + 'T00:00:00');
            const lastDate  = new Date(slots[slots.length - 1].startTime.substring(0, 10) + 'T00:00:00');
            this._minWeek   = startOfWeek(firstDate);
            this._maxWeek   = startOfWeek(lastDate);

            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const todayWeek = startOfWeek(today);
            // Land on the earliest of: today's week vs. first-slot week
            this._weekStart = todayWeek <= this._minWeek ? this._minWeek : todayWeek;
            if (this._weekStart > this._maxWeek) this._weekStart = this._minWeek;
        })
        .catch(error => {
            this.errorMessage = error?.body?.message ?? 'An unexpected error occurred. Please try again.';
        })
        .finally(() => {
            this.isLoading = false;
        });
    }

    // ── Navigation handlers ───────────────────────────────────
    handlePrevWeek() {
        if (!this.isPrevDisabled) {
            this._weekStart = addDays(this._weekStart, -7);
            this._weekStart = new Date(this._weekStart); // trigger reactivity
        }
    }

    handleNextWeek() {
        if (!this.isNextDisabled) {
            this._weekStart = addDays(this._weekStart, 7);
            this._weekStart = new Date(this._weekStart);
        }
    }

    handleToday() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const w = startOfWeek(today);
        if (w < this._minWeek) { this._weekStart = new Date(this._minWeek); }
        else if (w > this._maxWeek) { this._weekStart = new Date(this._maxWeek); }
        else { this._weekStart = new Date(w); }
    }

    // ── Slot click ────────────────────────────────────────────
    handleSlotClick(event) {
        const startTime = event.currentTarget.dataset.start;
        const endTime   = event.currentTarget.dataset.end;
        this.selectedStartTime = startTime;
        // Force reactivity on slotRows
        this._slotMap = new Map(this._slotMap);

        this.dispatchEvent(new CustomEvent('slotselect', {
            detail:   { startTime, endTime },
            bubbles:  true,
            composed: true
        }));
    }

    // ── Helpers ───────────────────────────────────────────────
    _timeLabel(iso) {
        const d = new Date(iso);
        return d.toLocaleTimeString('en-GB', TIME_FMT);
    }
}
