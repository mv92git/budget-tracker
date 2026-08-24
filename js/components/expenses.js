// Expenses Component: Manages Granular House Expenses & Categories
import { formatINR, formatDateIN } from '../formatters.js';

export class ExpensesComponent {
  constructor(store, container) {
    this.store = store;
    this.container = container;
  }

  render(selectedMonth) {
    const state = this.store.getState();
    const expenses = (state.expenses || []).filter(e => e.month === selectedMonth);
    const categories = state.categories.expenses;
    const totalExpenses = expenses.reduce((sum, item) => sum + Number(item.amount || 0), 0);

    this.container.innerHTML = `
      <div class="section-header">
        <div>
          <h1 class="page-title">House & Living Expenses</h1>
          <p class="page-subtitle">Track rent, groceries, domestic help, utilities, and daily spending</p>
        </div>
        <div style="display: flex; gap: 8px;">
          <button class="btn btn-primary" id="btn-add-expense-modal">
            <span class="material-symbols-rounded">add</span> Add New Expense
          </button>
        </div>
      </div>

      <!-- Quick Summary Row -->
      <div class="card-panel" style="padding: 16px 24px; background: var(--md-sys-color-surface-container-low);">
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;">
          <div>
            <span style="font-size: 13px; color: var(--md-sys-color-on-surface-variant); font-weight: 500;">Total Spent This Month</span>
            <div style="font-size: 24px; font-weight: 700; color: var(--md-sys-color-on-surface);">${formatINR(totalExpenses)}</div>
          </div>
          <div style="display: flex; gap: 8px;">
            <select id="expense-category-filter" class="form-select" style="width: auto; padding: 8px 12px;">
              <option value="ALL">All Categories</option>
              ${categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
            </select>
          </div>
        </div>
      </div>

      <!-- Expenses Table -->
      <div class="card-panel" style="padding: 0; overflow: hidden;">
        ${expenses.length === 0 ? `
          <div class="empty-state">
            <span class="material-symbols-rounded">receipt_long</span>
            <div class="empty-title">No expenses recorded for this month</div>
            <p>Start recording your house expenses by clicking "+ Add New Expense".</p>
          </div>
        ` : `
          <div class="table-responsive">
            <table class="m3-table" id="expenses-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Payment Mode</th>
                  <th>Notes</th>
                  <th style="text-align: right;">Amount (₹)</th>
                  <th style="text-align: center;">Actions</th>
                </tr>
              </thead>
              <tbody>
                ${expenses.map(item => {
                  const cat = categories.find(c => c.id === item.categoryId) || { name: item.categoryId, icon: 'category', color: '#5f6368' };
                  return `
                    <tr data-category="${item.categoryId}">
                      <td style="white-space: nowrap; font-weight: 500;">${formatDateIN(item.date)}</td>
                      <td style="font-weight: 600;">${item.title}</td>
                      <td>
                        <span class="chip" style="background-color: ${cat.color}15; color: ${cat.color}; font-weight: 600;">
                          <span class="material-symbols-rounded" style="font-size: 14px;">${cat.icon}</span>
                          ${cat.name}
                        </span>
                      </td>
                      <td><span class="chip chip-neutral">${item.paymentMode || 'UPI / NetBanking'}</span></td>
                      <td style="color: var(--md-sys-color-on-surface-variant); font-size: 13px;">${item.notes || '-'}</td>
                      <td style="text-align: right; font-weight: 700; font-size: 15px;">${formatINR(item.amount)}</td>
                      <td style="text-align: center; white-space: nowrap;">
                        <button class="btn-icon btn-edit-expense" data-id="${item.id}" title="Edit Expense">
                          <span class="material-symbols-rounded" style="font-size: 18px;">edit</span>
                        </button>
                        <button class="btn-icon btn-delete-expense" data-id="${item.id}" title="Delete Expense">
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
    document.getElementById('btn-add-expense-modal')?.addEventListener('click', () => {
      window.app.openExpenseModal();
    });

    const filterSelect = document.getElementById('expense-category-filter');
    filterSelect?.addEventListener('change', (e) => {
      const selected = e.target.value;
      const rows = this.container.querySelectorAll('#expenses-table tbody tr');
      rows.forEach(row => {
        if (selected === 'ALL' || row.dataset.category === selected) {
          row.style.display = '';
        } else {
          row.style.display = 'none';
        }
      });
    });

    this.container.querySelectorAll('.btn-delete-expense').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = btn.dataset.id;
        if (confirm('Are you sure you want to delete this expense item?')) {
          this.store.deleteExpense(id);
          window.app.showToast('Expense removed');
          window.app.refreshCurrentView();
        }
      });
    });

    this.container.querySelectorAll('.btn-edit-expense').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        const exp = this.store.getState().expenses.find(e => e.id === id);
        if (exp) {
          window.app.openExpenseModal(exp);
        }
      });
    });
  }
}
