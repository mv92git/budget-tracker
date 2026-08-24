// Investments Component: SIP, Stocks, PPF, NPS, Gold Portfolio Tracker
import { formatINR, formatDateIN } from '../formatters.js';

export class InvestmentsComponent {
  constructor(store, container) {
    this.store = store;
    this.container = container;
  }

  render(selectedMonth) {
    const state = this.store.getState();
    const investments = (state.investments || []).filter(i => i.month === selectedMonth);
    const allInvestments = state.investments || [];
    const categories = state.categories.investments;

    const monthlyContribution = investments.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const totalPortfolioEst = allInvestments.reduce((sum, item) => sum + Number(item.portfolioValue || item.amount || 0), 0);

    this.container.innerHTML = `
      <div class="section-header">
        <div>
          <h1 class="page-title">Investments & Wealth Tracker</h1>
          <p class="page-subtitle">Monthly SIPs, Mutual Funds, Direct Equity, PPF, NPS & Sovereign Gold</p>
        </div>
        <div style="display: flex; gap: 8px;">
          <button class="btn btn-primary" id="btn-add-investment-modal">
            <span class="material-symbols-rounded">add</span> Add Investment Entry
          </button>
        </div>
      </div>

      <!-- Metric Highlights -->
      <div class="kpi-grid">
        <div class="kpi-card kpi-green">
          <div class="kpi-header">
            <span class="kpi-label">Invested This Month</span>
            <div class="kpi-icon"><span class="material-symbols-rounded">savings</span></div>
          </div>
          <div class="kpi-value">${formatINR(monthlyContribution)}</div>
          <div class="kpi-subtext">SIP & Monthly Inflow</div>
        </div>

        <div class="kpi-card kpi-blue">
          <div class="kpi-header">
            <span class="kpi-label">Total Portfolio Asset Value</span>
            <div class="kpi-icon"><span class="material-symbols-rounded">account_balance</span></div>
          </div>
          <div class="kpi-value">${formatINR(totalPortfolioEst, true)}</div>
          <div class="kpi-subtext">Estimated Corpus</div>
        </div>

        <div class="kpi-card kpi-purple">
          <div class="kpi-header">
            <span class="kpi-label">Active Investment Streams</span>
            <div class="kpi-icon"><span class="material-symbols-rounded">pie_chart</span></div>
          </div>
          <div class="kpi-value">${investments.length}</div>
          <div class="kpi-subtext">SIPs & Deposits this month</div>
        </div>
      </div>

      <!-- Investments Table -->
      <div class="card-panel" style="padding: 0; overflow: hidden;">
        ${investments.length === 0 ? `
          <div class="empty-state">
            <span class="material-symbols-rounded">trending_up</span>
            <div class="empty-title">No investments recorded for this month</div>
            <p>Track your Mutual Fund SIPs, Stocks, PPF or NPS contributions.</p>
          </div>
        ` : `
          <div class="table-responsive">
            <table class="m3-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Investment Name</th>
                  <th>Asset Type</th>
                  <th>Platform / Broker</th>
                  <th style="text-align: right;">Portfolio Value</th>
                  <th style="text-align: right;">Monthly Inflow</th>
                  <th style="text-align: center;">Actions</th>
                </tr>
              </thead>
              <tbody>
                ${investments.map(item => {
                  const cat = categories.find(c => c.id === item.type) || { name: item.type, icon: 'trending_up', color: '#1e8e3e' };
                  return `
                    <tr>
                      <td style="white-space: nowrap; font-weight: 500;">${formatDateIN(item.date)}</td>
                      <td style="font-weight: 600;">${item.name}</td>
                      <td>
                        <span class="chip" style="background-color: ${cat.color}15; color: ${cat.color}; font-weight: 600;">
                          <span class="material-symbols-rounded" style="font-size: 14px;">${cat.icon}</span>
                          ${cat.name}
                        </span>
                      </td>
                      <td><span class="chip chip-neutral">${item.platform || 'Direct'}</span></td>
                      <td style="text-align: right; color: var(--md-sys-color-on-surface-variant); font-size: 13px;">
                        ${item.portfolioValue ? formatINR(item.portfolioValue) : '-'}
                      </td>
                      <td style="text-align: right; font-weight: 700; color: var(--color-inr-green); font-size: 15px;">
                        +${formatINR(item.amount)}
                      </td>
                      <td style="text-align: center; white-space: nowrap;">
                        <button class="btn-icon btn-edit-investment" data-id="${item.id}" title="Edit">
                          <span class="material-symbols-rounded" style="font-size: 18px;">edit</span>
                        </button>
                        <button class="btn-icon btn-delete-investment" data-id="${item.id}" title="Delete">
                          <span class="material-symbols-rounded" style="font-size: 18px; color: var(--md-sys-color-error);">delete</span>
                        </button>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        `}
      </div>
    `;

    this.attachEvents(selectedMonth);
  }

  attachEvents(selectedMonth) {
    document.getElementById('btn-add-investment-modal')?.addEventListener('click', () => {
      window.app.openInvestmentModal();
    });

    this.container.querySelectorAll('.btn-delete-investment').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        if (confirm('Delete this investment record?')) {
          this.store.deleteInvestment(id);
          window.app.showToast('Investment record deleted');
          window.app.refreshCurrentView();
        }
      });
    });

    this.container.querySelectorAll('.btn-edit-investment').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        const inv = this.store.getState().investments.find(i => i.id === id);
        if (inv) {
          window.app.openInvestmentModal(inv);
        }
      });
    });
  }
}
