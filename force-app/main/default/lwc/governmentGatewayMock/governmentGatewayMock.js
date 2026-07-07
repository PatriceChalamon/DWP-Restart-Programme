import { LightningElement, track } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';

export default class GovernmentGatewayMock extends NavigationMixin(LightningElement) {
  @track userId = '';
  @track password = '';
  @track showPassword = false;

  // Validation state
  errors = []; // [{ field: 'userId'|'password', message: '...' }]

  /* ===== Template getters ===== */
  get inputType() {
    return this.showPassword ? 'text' : 'password';
  }
  get toggleLabel() {
    return this.showPassword ? 'Hide' : 'Show';
  }
  get userIdDisplay() {
    return this.userId || '(no ID entered)';
  }

  // Error helpers for template
  get hasErrors() {
    return this.errors.length > 0;
  }
  get userIdError() {
    return this._fieldError('userId');
  }
  get passwordError() {
    return this._fieldError('password');
  }
  get userIdAriaInvalid() {
    return this.userIdError ? 'true' : 'false';
  }
  get passwordAriaInvalid() {
    return this.passwordError ? 'true' : 'false';
  }
  get userIdFormGroupClass() {
    return `govuk-form-group${this.userIdError ? ' govuk-form-group--error' : ''}`;
  }
  get passwordFormGroupClass() {
    return `govuk-form-group${this.passwordError ? ' govuk-form-group--error' : ''}`;
  }
  get userIdInputClass() {
    return `govuk-input${this.userIdError ? ' govuk-input--error' : ''}`;
  }
  get passwordInputClass() {
    return `govuk-input${this.passwordError ? ' govuk-input--error' : ''}`;
  }

  get errorItems() {
    // anchors for the error summary
    return this.errors.map(e => ({
      ...e,
      href: e.field === 'userId' ? '#gguid' : '#ggpwd'
    }));
  }

  /* ===== Handlers ===== */
  handleChangeUserId = (e) => {
    const clean = (e.target.value || '').replace(/[^a-zA-Z0-9]/g, '').slice(0, 12);
    this.userId = clean;
    this._clearFieldError('userId');
  };

  handleChangePassword = (e) => {
    this.password = e.target.value || '';
    this._clearFieldError('password');
  };

  toggleShowPassword = () => {
    this.showPassword = !this.showPassword;
  };

  handleSignIn = () => {
    // Build validation errors (so GDS error summary/field errors still work)
    this.errors = [];
    if (!this.userId) {
      this.errors.push({ field: 'userId', message: 'Enter your GOV.UK One Login user ID' });
    }
    if (!this.password) {
      this.errors.push({ field: 'password', message: 'Enter your password' });
    }

    if (this.errors.length) {
      // focus error summary
      requestAnimationFrame(() => {
        const summary = this.template.querySelector('.govuk-error-summary');
        summary && summary.focus();
      });
      return;
    }

    // No errors → navigate to Experience Cloud named page "registration__c"
    this[NavigationMixin.Navigate]({
      type: 'comm__namedPage',
      attributes: { name: 'Home' }
    });
  };

  focusField = (evt) => {
    evt.preventDefault();
    const field = evt.currentTarget?.dataset?.field;
    const selector = field === 'userId' ? '#gguid' : '#ggpwd';
    const el = this.template.querySelector(selector);
    el && el.focus();
  };

  noop = (e) => e?.preventDefault?.();

  /* ===== Private helpers ===== */
  _fieldError(field) {
    const f = this.errors.find(e => e.field === field);
    return f ? f.message : '';
  }
  _clearFieldError(field) {
    this.errors = this.errors.filter(e => e.field !== field);
  }
}