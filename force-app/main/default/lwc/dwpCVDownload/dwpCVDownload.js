import { LightningElement, api } from 'lwc';
import { FlowNavigationNextEvent } from 'lightning/flowSupport';

export default class DwpCVDownload extends LightningElement {
    @api availableActions = [];

    @api cvName        = '';
    @api cvEmail       = '';
    @api cvPhone       = '';
    @api cvProfile     = '';
    @api cvJobTitle    = '';
    @api cvEmployer    = '';
    @api cvWorkDesc    = '';
    @api cvEduQual     = '';
    @api cvEduInst     = '';
    @api cvEduYear     = '';
    @api cvEduGrade    = '';
    @api cvCustomTitle = '';
    @api cvCustomBody  = '';

    handleDownload() {
        const sections = [];

        if (this.cvProfile) {
            sections.push(`<div class="dwp-cv-section">
                <h2 class="dwp-cv-section-title">Personal profile</h2>
                <p>${this._esc(this.cvProfile)}</p>
            </div>`);
        }

        if (this.cvJobTitle || this.cvEmployer || this.cvWorkDesc) {
            sections.push(`<div class="dwp-cv-section">
                <h2 class="dwp-cv-section-title">Work history</h2>
                ${this.cvJobTitle ? `<p class="dwp-cv-role">${this._esc(this.cvJobTitle)}</p>` : ''}
                ${this.cvEmployer ? `<p class="dwp-cv-hint">${this._esc(this.cvEmployer)}</p>` : ''}
                ${this.cvWorkDesc ? `<p>${this._esc(this.cvWorkDesc)}</p>` : ''}
            </div>`);
        }

        if (this.cvEduQual || this.cvEduInst) {
            const meta = [this.cvEduInst, this.cvEduYear, this.cvEduGrade].filter(Boolean).join(' · ');
            sections.push(`<div class="dwp-cv-section">
                <h2 class="dwp-cv-section-title">Education and training</h2>
                ${this.cvEduQual ? `<p class="dwp-cv-role">${this._esc(this.cvEduQual)}</p>` : ''}
                ${meta ? `<p class="dwp-cv-hint">${this._esc(meta)}</p>` : ''}
            </div>`);
        }

        if (this.cvCustomTitle || this.cvCustomBody) {
            sections.push(`<div class="dwp-cv-section">
                <h2 class="dwp-cv-section-title">${this._esc(this.cvCustomTitle)}</h2>
                <p>${this._esc(this.cvCustomBody)}</p>
            </div>`);
        }

        const contact = [this.cvEmail, this.cvPhone].filter(Boolean).join('  |  ');

        // Inject CV content directly into the page body
        const printDiv = document.createElement('div');
        printDiv.id = 'dwp-cv-print-root';
        printDiv.innerHTML = `
            <div class="dwp-cv-header">
                <h1 class="dwp-cv-name">${this._esc(this.cvName)}</h1>
                ${contact ? `<p class="dwp-cv-contact">${this._esc(contact)}</p>` : ''}
            </div>
            ${sections.join('')}
        `;

        // Inject print-only styles that hide everything except our div
        const printStyle = document.createElement('style');
        printStyle.id = 'dwp-cv-print-styles';
        printStyle.textContent = `
            @media print {
                body > *:not(#dwp-cv-print-root) { display: none !important; }
                #dwp-cv-print-root {
                    display: block !important;
                    font-family: Arial, Helvetica, sans-serif;
                    font-size: 11pt;
                    color: #000;
                    background: #fff;
                    padding: 15mm;
                }
                .dwp-cv-header {
                    border-bottom: 3px solid #000;
                    padding-bottom: 12px;
                    margin-bottom: 20px;
                }
                .dwp-cv-name {
                    font-size: 24pt;
                    font-weight: 700;
                    margin: 0 0 6px 0;
                }
                .dwp-cv-contact {
                    font-size: 10pt;
                    color: #505a5f;
                    margin: 0;
                }
                .dwp-cv-section {
                    border-bottom: 1px solid #b1b4b6;
                    padding: 14px 0;
                }
                .dwp-cv-section:last-child { border-bottom: none; }
                .dwp-cv-section-title {
                    font-size: 11pt;
                    font-weight: 700;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                    margin: 0 0 8px 0;
                }
                .dwp-cv-section p { font-size: 11pt; line-height: 1.5; margin: 0 0 4px 0; }
                .dwp-cv-role { font-weight: 700; }
                .dwp-cv-hint { color: #505a5f; font-size: 10pt; }
                @page { size: A4; margin: 15mm; }
            }
        `;

        document.body.appendChild(printDiv);
        document.head.appendChild(printStyle);

        const cleanup = () => {
            document.body.removeChild(printDiv);
            document.head.removeChild(printStyle);
            window.removeEventListener('afterprint', cleanup);
        };
        window.addEventListener('afterprint', cleanup);

        window.print();
    }

    handleDone() {
        this.dispatchEvent(new FlowNavigationNextEvent());
    }

    _esc(str) {
        return (str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
    }
}
