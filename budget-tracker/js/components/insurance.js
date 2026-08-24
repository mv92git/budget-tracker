// Insurance Component: Health, Term Life, Motor, Property Policy Manager
import { formatINR, formatDateIN } from '../formatters.js';

export class InsuranceComponent {
  constructor(store, container) {
    this.store = store;
    this.container = container;
  }

  render(selectedMonth) {
    const state = this.store.getState();
    const policies = state.insurance || [];
    const categories = state.categories.insurance;

    const totalSumInsured = policies.reduce((sum, item) => sum + Number(item.sumInsured || 0), 0);
    const totalAnnualPremiums = policies.reduce((sum, item) => sum + Number(item.premiumAmount || 0), 0);

    this.container.innerHTML = `
      <div class="section-header">
        <div>
          <h1 class="page-title">Insurance Portfolio & Policies</h1>
          <p class="page-subtitle">Health mediclaim, term life coverage, motor, and renewal reminders</p>
        </div>
        <div style="display: flex; gap: 8px;">
          <button class="btn btn-primary" id="btn-add-insurance-modal">
            <span class="material-symbols-rounded">add</span> Add Insurance Policy
          </button>
        </div>
      </div>

      <!-- KPI Summary Cards -->
      <div class="kpi-grid">
        <div class="kpi-card kpi-blue">
          <div class="kpi-header">
            <span class="kpi-label">Total Risk Coverage (Sum Insured)</span>
            <div class="kpi-icon"><span class="material-symbols-rounded">shield</span></div>
          </div>
          <div class="kpi-value">${formatINR(totalSumInsured, true)}</div>
          <div class="kpi-subtext">Life & Health Protection</div>
        </div>

        <div class="kpi-card kpi-amber">
          <div class="kpi-header">
            <span class="kpi-label">Annual Premium Outflow</span>
            <div class="kpi-icon"><span class="material-symbols-rounded">payments</span></div>
          </div>
          <div class="kpi-value">${formatINR(totalAnnualPremiums)}</div>
          <div class="kpi-subtext">~${formatINR(Math.round(totalAnnualPremiums / 12))}/month amortized</div>
        </div>

        <div class="kpi-card kpi-green">
          <div class="kpi-header">
            <span class="kpi-label">Active Policies</span>
            <div class="kpi-icon"><span class="material-symbols-rounded">verified_user</span></div>
          </div>
          <div class="kpi-value">${policies.length}</div>
          <div class="kpi-subtext">Up to date coverage</div>
        </div>
      </div>

      <!-- Policies Grid / Cards -->
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 20px;">
        ${policies.length === 0 ? `
          <div class="card-panel" style="grid-column: 1 / -1;">
            <div class="empty-state">
              <span class="material-symbols-rounded">health_and_safety</span>
              <div class="empty-title">No insurance policies added yet</div>
              <p>Add your Term Life and Health insurance policies with renewal dates.</p>
            </div>
          </div>
        ` : policies.map(policy => {
          const cat = categories.find(c => c.id === policy.type) || { name: policy.type, icon: 'shield', color: '#1a73e8' };
          
          // Renewal warning calculation
          let renewalNotice = 'Regular';
          let renewalColor = 'chip-neutral';
          if (policy.renewalDate) {
            const renewal = new Date(policy.renewalDate);
            const today = new Date();
            const diffDays = Math.ceil((renewal - today) / (1000 * 60 * 60 * 24));
            if (diffDays <= 30 && diffDays >= 0) {
              renewalNotice = `Due in ${diffDays} days`;
              renewalColor = 'chip-danger';
            } else if (diffDays < 0) {
              renewalNotice = 'Overdue';
              renewalColor = 'chip-danger';
            } else {
              renewalNotice = `Renews ${formatDateIN(policy.renewalDate)}`;
              renewalColor = 'chip-neutral';
            }
          }

          return `
            <div class="card-panel" style="display: flex; flex-direction: column; justify-content: space-between; margin-bottom: 0;">
              <div>
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px;">
                  <span class="chip" style="background-color: ${cat.color}15; color: ${cat.color}; font-weight: 600;">
                    <span class="material-symbols-rounded" style="font-size: 14px;">${cat.icon}</span>
                    ${cat.name}
                  </span>
                  <span class="chip ${renewalColor}">${renewalNotice}</span>
                </div>

                <h3 style="font-size: 17px; font-weight: 600; color: var(--md-sys-color-on-surface); margin-bottom: 4px;">
                  ${policy.policyName}
                </h3>
                <div style="font-size: 13px; color: var(--md-sys-color-on-surface-variant); margin-bottom: 16px;">
                  Provider: <strong>${policy.provider || 'N/A'}</strong> ${policy.policyNumber ? `• #${policy.policyNumber}` : ''}
                </div>

                <div style="background: var(--md-sys-color-surface-container-low); padding: 12px; border-radius: var(--shape-corner-md); margin-bottom: 12px;">
                  <div style="display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 6px;">
                    <span style="color: var(--md-sys-color-on-surface-variant);">Sum Insured:</span>
                    <strong style="color: var(--md-sys-color-on-surface);">${formatINR(policy.sumInsured, true)}</strong>
                  </div>
                  <div style="display: flex; justify-content: space-between; font-size: 13px;">
                    <span style="color: var(--md-sys-color-on-surface-variant);">Premium (${policy.frequency || 'Annual'}):</span>
                    <strong style="color: var(--color-inr-blue);">${formatINR(policy.premiumAmount)}</strong>
                  </div>
                </div>

                ${policy.notes ? `<p style="font-size: 12px; color: var(--md-sys-color-on-surface-variant);">${policy.notes}</p>` : ''}
              </div>

              <div style="display: flex; justify-content: flex-end; gap: 8px; margin-top: 16px; border-top: 1px solid var(--md-sys-color-surface-container); padding-top: 12px;">
                <button class="btn-icon btn-edit-insurance" data-id="${policy.id}" title="Edit Policy">
                  <span class="material-symbols-rounded" style="font-size: 18px;">edit</span>
                </button>
                <button class="btn-icon btn-delete-insurance" data-id="${policy.id}" title="Delete Policy">
                  <span class="material-symbols-rounded" style="font-size: 18px; color: var(--md-sys-color-error);">delete</span>
                </button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    this.attachEvents(selectedMonth);
  }

  attachEvents(selectedMonth) {
    document.getElementById('btn-add-insurance-modal')?.addEventListener('click', () => {
      window.app.openInsuranceModal();
    });

    this.container.querySelectorAll('.btn-delete-insurance').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        if (confirm('Delete this insurance policy?')) {
          this.store.deleteInsurance(id);
          window.app.showToast('Insurance policy removed');
          window.app.refreshCurrentView();
        }
      });
    });

    this.container.querySelectorAll('.btn-edit-insurance').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        const ins = this.store.getState().insurance.find(p => p.id === id);
        if (ins) {
          window.app.openInsuranceModal(ins);
        }
      });
    });
  }
}
