// Credit Cards & Bills Component: Credit Cards Visualizer, Utilization Gauge & Recurring Bills
import { formatINR } from '../formatters.js';

export class CardsBillsComponent {
  constructor(store, container) {
    this.store = store;
    this.container = container;
  }

  render(selectedMonth) {
    const state = this.store.getState();
    const cards = state.creditCards || [];
    const bills = (state.bills || []).filter(b => b.month === selectedMonth);

    const totalLimit = cards.reduce((sum, c) => sum + Number(c.creditLimit || 0), 0);
    const totalOutstanding = cards.reduce((sum, c) => sum + Number(c.currentOutstanding || 0), 0);
    const overallUtil = totalLimit > 0 ? ((totalOutstanding / totalLimit) * 100).toFixed(1) : 0;

    const totalBills = bills.reduce((sum, b) => sum + Number(b.amount || 0), 0);
    const paidBills = bills.filter(b => b.isPaid).reduce((sum, b) => sum + Number(b.amount || 0), 0);
    const pendingBills = totalBills - paidBills;

    this.container.innerHTML = `
      <div class="section-header">
        <div>
          <h1 class="page-title">Credit Cards & Bills Hub</h1>
          <p class="page-subtitle">Manage credit card statement dates, credit limits, 30% safety utilization, and monthly bills</p>
        </div>
        <div style="display: flex; gap: 8px;">
          <button class="btn btn-tonal" id="btn-add-bill-modal">
            <span class="material-symbols-rounded">receipt</span> Add Monthly Bill
          </button>
          <button class="btn btn-primary" id="btn-add-card-modal">
            <span class="material-symbols-rounded">credit_card</span> Add Credit Card
          </button>
        </div>
      </div>

      <!-- Overall Utilization Alert -->
      <div class="card-panel" style="padding: 18px 24px; margin-bottom: 24px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; flex-wrap: wrap; gap: 8px;">
          <div>
            <span style="font-size: 13px; font-weight: 600; color: var(--md-sys-color-on-surface-variant); text-transform: uppercase;">
              Total Credit Card Utilization (All Cards)
            </span>
            <div style="font-size: 22px; font-weight: 700; color: var(--md-sys-color-on-surface);">
              ${formatINR(totalOutstanding)} / ${formatINR(totalLimit, true)}
            </div>
          </div>
          <div>
            <span class="chip ${overallUtil > 30 ? 'chip-danger' : 'chip-success'}" style="font-size: 13px; padding: 6px 14px;">
              ${overallUtil}% Credit Utilized ${overallUtil <= 30 ? '(Healthy < 30%)' : '(High Risk for CIBIL Score)'}
            </span>
          </div>
        </div>
        <div class="progress-track" style="height: 12px;">
          <div class="progress-fill ${overallUtil > 30 ? 'danger' : 'safe'}" style="width: ${Math.min(100, overallUtil)}%;"></div>
        </div>
      </div>

      <!-- Credit Cards Visualizer Grid -->
      <div style="margin-bottom: 32px;">
        <div class="card-panel-header">
          <div class="card-panel-title">
            <span class="material-symbols-rounded" style="color: var(--color-inr-blue);">credit_card</span>
            My Credit Cards (${cards.length})
          </div>
        </div>

        ${cards.length === 0 ? `
          <div class="card-panel">
            <div class="empty-state">
              <span class="material-symbols-rounded">credit_card_off</span>
              <div class="empty-title">No credit cards added</div>
              <p>Add your cards to track statement billing dates and credit utilization.</p>
            </div>
          </div>
        ` : `
          <div class="credit-cards-grid">
            ${cards.map(card => {
              const util = card.creditLimit > 0 ? ((card.currentOutstanding / card.creditLimit) * 100).toFixed(1) : 0;
              const cardClass = card.cardColor || 'gradient-hdfc';
              return `
                <div class="cc-card-item ${cardClass}">
                  <div class="cc-top">
                    <span class="cc-bank">${card.bank}</span>
                    <span class="cc-chip-icon"></span>
                  </div>

                  <div>
                    <div style="font-size: 14px; opacity: 0.9; font-weight: 500;">${card.cardName}</div>
                    <div class="cc-number">•••• •••• •••• ${card.last4 || '0000'}</div>
                    <div style="font-size: 12px; opacity: 0.9;">
                      Outstanding: <strong style="font-size: 14px;">${formatINR(card.currentOutstanding)}</strong>
                      <span style="font-size: 11px; opacity: 0.8;"> / ${formatINR(card.creditLimit, true)}</span>
                    </div>
                  </div>

                  <div class="cc-bottom">
                    <div>
                      <div class="cc-holder-label">Billing Dates</div>
                      <div style="font-size: 11px; font-weight: 600;">Gen: ${card.statementDate || '-'}th | Due: ${card.dueDate || '-'}th</div>
                    </div>
                    <div style="display: flex; gap: 6px; align-items: center;">
                      <span class="chip" style="background: rgba(255,255,255,0.2); color: #fff; font-size: 11px;">
                        ${util}% used
                      </span>
                      <button class="btn-icon btn-edit-card" data-id="${card.id}" style="color: #fff; width: 30px; height: 30px;" title="Edit Card">
                        <span class="material-symbols-rounded" style="font-size: 16px;">edit</span>
                      </button>
                      <button class="btn-icon btn-delete-card" data-id="${card.id}" style="color: #fff; width: 30px; height: 30px;" title="Delete Card">
                        <span class="material-symbols-rounded" style="font-size: 16px;">delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `}
      </div>

      <!-- Monthly Bills & Subscriptions Checklist -->
      <div class="card-panel">
        <div class="card-panel-header">
          <div>
            <div class="card-panel-title">
              <span class="material-symbols-rounded" style="color: var(--color-inr-purple);">receipt_long</span>
              Monthly Bills & Utilities Checklist
            </div>
            <div style="font-size: 13px; color: var(--md-sys-color-on-surface-variant); margin-top: 2px;">
              Paid: <strong>${formatINR(paidBills)}</strong> • Pending: <strong style="color: var(--color-inr-red);">${formatINR(pendingBills)}</strong>
            </div>
          </div>
          <button class="btn btn-outlined" id="btn-add-bill-modal-2">
            <span class="material-symbols-rounded">add</span> Add Bill
          </button>
        </div>

        ${bills.length === 0 ? `
          <div class="empty-state">
            <span class="material-symbols-rounded">checklist</span>
            <div class="empty-title">No bills added for this month</div>
            <p>Add your WiFi, Electricity, Mobile, OTT subscriptions and recurring payments.</p>
          </div>
        ` : `
          <div>
            ${bills.map(bill => `
              <div class="bill-item ${bill.isPaid ? 'paid' : ''}">
                <div class="bill-left">
                  <input type="checkbox" class="bill-check main-bill-check" data-id="${bill.id}" ${bill.isPaid ? 'checked' : ''}>
                  <div>
                    <div style="font-weight: 600; font-size: 14px; text-decoration: ${bill.isPaid ? 'line-through' : 'none'};">
                      ${bill.title}
                    </div>
                    <div style="font-size: 12px; color: var(--md-sys-color-on-surface-variant);">
                      Category: ${bill.category || 'Utility'} • Due: <strong>${bill.dueDate || 'End of month'}</strong>
                      ${bill.autoPay ? ' • <span class="chip chip-success" style="padding: 2px 6px; font-size: 10px;">AutoPay ON</span>' : ''}
                    </div>
                  </div>
                </div>

                <div style="display: flex; align-items: center; gap: 14px;">
                  <div style="font-weight: 700; font-size: 16px; color: ${bill.isPaid ? 'var(--color-inr-green)' : 'var(--md-sys-color-on-surface)'};">
                    ${formatINR(bill.amount)}
                  </div>
                  <button class="btn-icon btn-delete-bill" data-id="${bill.id}" title="Delete Bill">
                    <span class="material-symbols-rounded" style="font-size: 18px; color: var(--md-sys-color-error);">delete</span>
                  </button>
                </div>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    `;

    this.attachEvents(selectedMonth);
  }

  attachEvents(selectedMonth) {
    const openCardModal = () => window.app.openCreditCardModal();
    const openBillModal = () => window.app.openBillModal();

    document.getElementById('btn-add-card-modal')?.addEventListener('click', openCardModal);
    document.getElementById('btn-add-bill-modal')?.addEventListener('click', openBillModal);
    document.getElementById('btn-add-bill-modal-2')?.addEventListener('click', openBillModal);

    // Bill check toggles
    this.container.querySelectorAll('.main-bill-check').forEach(chk => {
      chk.addEventListener('change', (e) => {
        const id = e.target.dataset.id;
        this.store.toggleBillPaid(id);
        window.app.showToast('Bill marked as ' + (e.target.checked ? 'PAID' : 'PENDING'));
        window.app.refreshCurrentView();
      });
    });

    // Delete bill
    this.container.querySelectorAll('.btn-delete-bill').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        if (confirm('Delete this bill?')) {
          this.store.deleteBill(id);
          window.app.showToast('Bill deleted');
          window.app.refreshCurrentView();
        }
      });
    });

    // Edit/Delete Card
    this.container.querySelectorAll('.btn-delete-card').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.id;
        if (confirm('Delete this credit card?')) {
          this.store.deleteCreditCard(id);
          window.app.showToast('Credit card removed');
          window.app.refreshCurrentView();
        }
      });
    });

    this.container.querySelectorAll('.btn-edit-card').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.id;
        const card = this.store.getState().creditCards.find(c => c.id === id);
        if (card) {
          window.app.openCreditCardModal(card);
        }
      });
    });
  }
}
