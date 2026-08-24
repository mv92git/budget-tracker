// Dashboard Component: Renders Overview KPIs, Progress Gauges, Expense Distribution and Recent Activities
import { formatINR, formatMonthYear } from '../formatters.js';

export class DashboardComponent {
  constructor(store, container) {
    this.store = store;
    this.container = container;
  }

  render(selectedMonth) {
    const state = this.store.getState();
    const monthExpenses = (state.expenses || []).filter(e => e.month === selectedMonth);
    const monthInvestments = (state.investments || []).filter(i => i.month === selectedMonth);
    const bills = (state.bills || []).filter(b => b.month === selectedMonth);
    const creditCards = state.creditCards || [];

    // Calculations
    const monthlyIncome = state.monthlyBudgets?.[selectedMonth]?.income || state.profile.monthlyIncome || 0;
    const budgetLimit = state.monthlyBudgets?.[selectedMonth]?.budgetLimit || state.profile.monthlyBudgetLimit || 0;
    
    const totalExpenses = monthExpenses.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const totalInvestments = monthInvestments.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    
    const totalCreditOutstanding = creditCards.reduce((sum, c) => sum + Number(c.currentOutstanding || 0), 0);
    const totalCreditLimit = creditCards.reduce((sum, c) => sum + Number(c.creditLimit || 0), 0);
    const creditUtilizationPct = totalCreditLimit > 0 ? ((totalCreditOutstanding / totalCreditLimit) * 100).toFixed(1) : 0;

    const netSavings = monthlyIncome - (totalExpenses + totalInvestments);
    const savingsRate = monthlyIncome > 0 ? (((monthlyIncome - totalExpenses) / monthlyIncome) * 100).toFixed(1) : 0;
    const budgetUtilizationPct = budgetLimit > 0 ? Math.min(100, ((totalExpenses / budgetLimit) * 100)).toFixed(1) : 0;

    // Group expenses by category
    const categoryTotals = {};
    monthExpenses.forEach(exp => {
      categoryTotals[exp.categoryId] = (categoryTotals[exp.categoryId] || 0) + Number(exp.amount || 0);
    });

    const categoriesList = state.categories.expenses;
    const sortedCategories = Object.keys(categoryTotals)
      .map(catId => {
        const cat = categoriesList.find(c => c.id === catId) || { name: catId, color: '#5f6368', icon: 'category' };
        return {
          ...cat,
          total: categoryTotals[catId],
          percent: totalExpenses > 0 ? ((categoryTotals[catId] / totalExpenses) * 100).toFixed(1) : 0
        };
      })
      .sort((a, b) => b.total - a.total);

    // Pending bills
    const unpaidBills = bills.filter(b => !b.isPaid);
    const unpaidBillsTotal = unpaidBills.reduce((sum, b) => sum + Number(b.amount || 0), 0);

    this.container.innerHTML = `
      <div class="section-header">
        <div>
          <h1 class="page-title">Financial Overview</h1>
          <p class="page-subtitle">Monthly financial health & tracking for ${formatMonthYear(selectedMonth)}</p>
        </div>
        <div style="display: flex; gap: 8px;">
          <button class="btn btn-tonal" id="btn-edit-month-budget">
            <span class="material-symbols-rounded">tune</span> Set Monthly Targets
          </button>
          <button class="btn btn-primary" id="btn-quick-add-expense">
            <span class="material-symbols-rounded">add</span> Add Expense
          </button>
        </div>
      </div>

      <!-- KPI Summary Cards -->
      <div class="kpi-grid">
        <div class="kpi-card kpi-blue">
          <div class="kpi-header">
            <span class="kpi-label">Monthly Income</span>
            <div class="kpi-icon"><span class="material-symbols-rounded">account_balance_wallet</span></div>
          </div>
          <div class="kpi-value">${formatINR(monthlyIncome)}</div>
          <div class="kpi-subtext">Estimated Net Inflow</div>
        </div>

        <div class="kpi-card kpi-red">
          <div class="kpi-header">
            <span class="kpi-label">House & Living Expenses</span>
            <div class="kpi-icon"><span class="material-symbols-rounded">shopping_bag</span></div>
          </div>
          <div class="kpi-value">${formatINR(totalExpenses)}</div>
          <div class="kpi-subtext">${budgetUtilizationPct}% of ${formatINR(budgetLimit)} target</div>
        </div>

        <div class="kpi-card kpi-green">
          <div class="kpi-header">
            <span class="kpi-label">Investments & SIPs</span>
            <div class="kpi-icon"><span class="material-symbols-rounded">trending_up</span></div>
          </div>
          <div class="kpi-value">${formatINR(totalInvestments)}</div>
          <div class="kpi-subtext">Wealth compounding this month</div>
        </div>

        <div class="kpi-card ${creditUtilizationPct > 30 ? 'kpi-amber' : 'kpi-purple'}">
          <div class="kpi-header">
            <span class="kpi-label">Credit Card Outstanding</span>
            <div class="kpi-icon"><span class="material-symbols-rounded">credit_card</span></div>
          </div>
          <div class="kpi-value">${formatINR(totalCreditOutstanding)}</div>
          <div class="kpi-subtext">${creditUtilizationPct}% limit utilization ${creditUtilizationPct > 30 ? '⚠️ High' : '✅ Optimal (<30%)'}</div>
        </div>
      </div>

      <!-- Dashboard Layout -->
      <div class="dashboard-grid">
        <!-- Left Main Panel -->
        <div>
          <!-- Budget Progress Meter -->
          <div class="card-panel">
            <div class="card-panel-header">
              <div class="card-panel-title">
                <span class="material-symbols-rounded" style="color: var(--md-sys-color-primary)">speed</span>
                Monthly Budget Health
              </div>
              <span class="chip ${totalExpenses > budgetLimit ? 'chip-danger' : 'chip-success'}">
                ${totalExpenses > budgetLimit ? 'Budget Exceeded' : 'Under Budget'}
              </span>
            </div>

            <div class="progress-bar-wrapper">
              <div class="progress-header">
                <span>Spent ${formatINR(totalExpenses)}</span>
                <span>Budget Cap: ${formatINR(budgetLimit)}</span>
              </div>
              <div class="progress-track" style="height: 14px;">
                <div class="progress-fill ${totalExpenses > budgetLimit ? 'danger' : totalExpenses > budgetLimit * 0.85 ? 'warning' : 'safe'}" 
                     style="width: ${budgetUtilizationPct}%;"></div>
              </div>
            </div>

            <div style="display: flex; justify-content: space-between; margin-top: 12px; font-size: 13px; color: var(--md-sys-color-on-surface-variant);">
              <span>Savings Rate: <strong>${savingsRate}%</strong></span>
              <span>Available Budget Left: <strong>${formatINR(Math.max(0, budgetLimit - totalExpenses))}</strong></span>
              <span>Projected Free Cash: <strong>${formatINR(netSavings)}</strong></span>
            </div>
          </div>

          <!-- Expense Breakdown by Category -->
          <div class="card-panel">
            <div class="card-panel-header">
              <div class="card-panel-title">
                <span class="material-symbols-rounded" style="color: var(--color-inr-amber)">pie_chart</span>
                Top House & Living Categories
              </div>
            </div>

            ${sortedCategories.length === 0 ? `
              <div class="empty-state">
                <span class="material-symbols-rounded">receipt_long</span>
                <div class="empty-title">No expenses recorded for ${formatMonthYear(selectedMonth)}</div>
                <p>Click "Add Expense" to track your rent, groceries, maid salary, and more.</p>
              </div>
            ` : `
              <div style="display: flex; flex-direction: column; gap: 14px;">
                ${sortedCategories.map(cat => `
                  <div>
                    <div style="display: flex; justify-content: space-between; margin-bottom: 4px; font-size: 14px;">
                      <span style="display: flex; align-items: center; gap: 8px; font-weight: 500;">
                        <span class="material-symbols-rounded" style="font-size: 18px; color: ${cat.color};">${cat.icon}</span>
                        ${cat.name}
                      </span>
                      <span><strong>${formatINR(cat.total)}</strong> (${cat.percent}%)</span>
                    </div>
                    <div class="progress-track">
                      <div class="progress-fill" style="width: ${cat.percent}%; background-color: ${cat.color};"></div>
                    </div>
                  </div>
                `).join('')}
              </div>
            `}
          </div>
        </div>

        <!-- Right Side Widgets -->
        <div>
          <!-- Pending Utility Bills Checklist -->
          <div class="card-panel">
            <div class="card-panel-header">
              <div class="card-panel-title">
                <span class="material-symbols-rounded" style="color: var(--color-inr-red)">event_upcoming</span>
                Bills Due (${unpaidBills.length})
              </div>
              <span style="font-size: 13px; font-weight: 600; color: var(--color-inr-red);">${formatINR(unpaidBillsTotal)}</span>
            </div>

            ${unpaidBills.length === 0 ? `
              <div style="text-align: center; padding: 20px; color: var(--color-inr-green); font-size: 14px; font-weight: 500;">
                <span class="material-symbols-rounded" style="font-size: 32px; display: block; margin-bottom: 4px;">task_alt</span>
                All bills paid for this month!
              </div>
            ` : `
              <div>
                ${unpaidBills.slice(0, 4).map(bill => `
                  <div class="bill-item" style="padding: 10px 12px; margin-bottom: 8px;">
                    <div class="bill-left">
                      <input type="checkbox" class="bill-check dash-bill-check" data-id="${bill.id}">
                      <div>
                        <div style="font-weight: 600; font-size: 13px;">${bill.title}</div>
                        <div style="font-size: 11px; color: var(--md-sys-color-on-surface-variant);">Due by ${bill.dueDate || 'End of month'}</div>
                      </div>
                    </div>
                    <div style="font-weight: 700; font-size: 14px;">${formatINR(bill.amount)}</div>
                  </div>
                `).join('')}
              </div>
            `}
          </div>

          <!-- Quick Credit Cards Summary -->
          <div class="card-panel">
            <div class="card-panel-header">
              <div class="card-panel-title">
                <span class="material-symbols-rounded" style="color: var(--md-sys-color-primary)">credit_card</span>
                Cards Overview
              </div>
            </div>

            <div style="display: flex; flex-direction: column; gap: 10px;">
              ${creditCards.slice(0, 3).map(card => {
                const util = card.creditLimit > 0 ? ((card.currentOutstanding / card.creditLimit) * 100).toFixed(0) : 0;
                return `
                  <div style="border: 1px solid var(--md-sys-color-outline-variant); border-radius: var(--shape-corner-md); padding: 12px; background: var(--md-sys-color-surface-container-low);">
                    <div style="display: flex; justify-content: space-between; font-size: 13px; font-weight: 600;">
                      <span>${card.bank} ${card.cardName}</span>
                      <span>${formatINR(card.currentOutstanding)}</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; font-size: 11px; color: var(--md-sys-color-on-surface-variant); margin-top: 4px;">
                      <span>Limit: ${formatINR(card.creditLimit, true)}</span>
                      <span style="color: ${util > 30 ? 'var(--color-inr-red)' : 'var(--color-inr-green)'}; font-weight: 600;">${util}% used (Due ${card.dueDate}th)</span>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    this.attachEvents(selectedMonth);
  }

  attachEvents(selectedMonth) {
    document.getElementById('btn-quick-add-expense')?.addEventListener('click', () => {
      window.app.openExpenseModal();
    });

    document.getElementById('btn-edit-month-budget')?.addEventListener('click', () => {
      window.app.openBudgetLimitModal(selectedMonth);
    });

    this.container.querySelectorAll('.dash-bill-check').forEach(chk => {
      chk.addEventListener('change', (e) => {
        const id = e.target.dataset.id;
        this.store.toggleBillPaid(id);
        window.app.showToast('Bill status updated');
        this.render(selectedMonth);
      });
    });
  }
}
