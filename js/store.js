// Store: Handles State Management and Persistence (LocalStorage + IndexedDB / JSON export)

const STORAGE_KEY = 'm3_budget_tracker_data_v1';

export const DEFAULT_CATEGORIES = {
  expenses: [
    { id: 'rent', name: 'House Rent / EMI', icon: 'home', color: '#1a73e8' },
    { id: 'groceries', name: 'Groceries & Supplies', icon: 'shopping_cart', color: '#1e8e3e' },
    { id: 'electricity_water', name: 'Electricity & Water', icon: 'bolt', color: '#f9ab00' },
    { id: 'domestic_help', name: 'Cook / Maid / Driver', icon: 'cleaning_services', color: '#9334e6' },
    { id: 'wifi_mobile', name: 'WiFi & Mobile Bills', icon: 'wifi', color: '#12b5cb' },
    { id: 'fuel_cab', name: 'Fuel & Cab / Commute', icon: 'local_gas_station', color: '#e37400' },
    { id: 'dining_out', name: 'Dining & Swiggy/Zomato', icon: 'restaurant', color: '#d93025' },
    { id: 'shopping', name: 'Shopping & Personal Care', icon: 'checkroom', color: '#f439a0' },
    { id: 'health_medical', name: 'Medicines & Doctor', icon: 'medical_services', color: '#e52592' },
    { id: 'education', name: 'School / Kids Fees', icon: 'school', color: '#00796b' },
    { id: 'misc', name: 'Miscellaneous', icon: 'category', color: '#5f6368' }
  ],
  investments: [
    { id: 'mf_sip', name: 'Mutual Fund SIP', icon: 'query_stats', color: '#1a73e8' },
    { id: 'direct_stocks', name: 'Direct Equity / Stocks', icon: 'trending_up', color: '#1e8e3e' },
    { id: 'ppf_epf', name: 'PPF / EPF / VPF', icon: 'savings', color: '#f9ab00' },
    { id: 'nps', name: 'National Pension Scheme (NPS)', icon: 'account_balance', color: '#9334e6' },
    { id: 'fd_rd', name: 'Fixed / Recurring Deposit', icon: 'lock_clock', color: '#12b5cb' },
    { id: 'gold_sgb', name: 'Sovereign Gold Bond / Gold', icon: 'monetization_on', color: '#e37400' },
    { id: 'crypto_reit', name: 'REITs / Other Assets', icon: 'apartment', color: '#00796b' }
  ],
  insurance: [
    { id: 'health_ins', name: 'Health Insurance (Mediclaim)', icon: 'favorite', color: '#d93025' },
    { id: 'term_life', name: 'Term Life Insurance', icon: 'shield', color: '#1a73e8' },
    { id: 'car_bike', name: 'Motor / Vehicle Insurance', icon: 'directions_car', color: '#e37400' },
    { id: 'home_ins', name: 'Home / Property Insurance', icon: 'roofing', color: '#1e8e3e' }
  ]
};

const getInitialData = () => ({
  version: 1,
  lastUpdated: new Date().toISOString(),
  profile: {
    name: 'User',
    monthlyBudgetLimit: 120000,
    monthlyIncome: 180000
  },
  gdrive: {
    clientId: '',
    apiKey: '',
    folderName: 'BudgetTracker_Sync',
    fileId: null,
    lastSyncTime: null,
    autoSync: false
  },
  categories: DEFAULT_CATEGORIES,
  // Records keyed by month e.g. "2026-08"
  monthlyBudgets: {
    // "2026-08": { income: 180000, budgetLimit: 120000 }
  },
  expenses: [
    {
      id: 'demo_exp_1',
      month: '2026-08',
      date: '2026-08-01',
      title: 'Flat House Rent',
      categoryId: 'rent',
      amount: 32000,
      paymentMode: 'NetBanking / UPI',
      notes: 'Paid to Owner'
    },
    {
      id: 'demo_exp_2',
      month: '2026-08',
      date: '2026-08-05',
      title: 'Monthly Supermarket Grocery (Blinkit/Dmart)',
      categoryId: 'groceries',
      amount: 14500,
      paymentMode: 'Credit Card',
      notes: 'HDFC Regalia'
    },
    {
      id: 'demo_exp_3',
      month: '2026-08',
      date: '2026-08-08',
      title: 'House Maid & Cook Salary',
      categoryId: 'domestic_help',
      amount: 8000,
      paymentMode: 'UPI',
      notes: 'Cash/UPI transfer'
    },
    {
      id: 'demo_exp_4',
      month: '2026-08',
      date: '2026-08-12',
      title: 'Electricity Bill (BESCOM/Tata Power)',
      categoryId: 'electricity_water',
      amount: 3250,
      paymentMode: 'UPI',
      notes: 'Monthly billing'
    }
  ],
  investments: [
    {
      id: 'demo_inv_1',
      month: '2026-08',
      date: '2026-08-10',
      name: 'Nifty 50 Index Fund SIP',
      type: 'mf_sip',
      amount: 15000,
      platform: 'Zerodha Coin / Groww',
      portfolioValue: 450000
    },
    {
      id: 'demo_inv_2',
      month: '2026-08',
      date: '2026-08-10',
      name: 'Parag Parikh Flexi Cap SIP',
      type: 'mf_sip',
      amount: 10000,
      platform: 'Groww',
      portfolioValue: 320000
    },
    {
      id: 'demo_inv_3',
      month: '2026-08',
      date: '2026-08-15',
      name: 'Public Provident Fund (PPF)',
      type: 'ppf_epf',
      amount: 12500,
      platform: 'SBI Online',
      portfolioValue: 680000
    }
  ],
  insurance: [
    {
      id: 'demo_ins_1',
      policyName: 'HDFC Ergo Optima Secure',
      type: 'health_ins',
      provider: 'HDFC ERGO',
      sumInsured: 2500000,
      premiumAmount: 22400,
      frequency: 'Annual',
      renewalDate: '2026-11-20',
      policyNumber: 'HDFC-ERGO-994821',
      notes: 'Family Floater (2 Adults + 1 Child)'
    },
    {
      id: 'demo_ins_2',
      policyName: 'Max Life Smart Secure Plus (Term)',
      type: 'term_life',
      provider: 'Max Life',
      sumInsured: 20000000,
      premiumAmount: 18500,
      frequency: 'Annual',
      renewalDate: '2027-02-14',
      policyNumber: 'MAX-TERM-884129',
      notes: 'Coverage till age 65, Critical Illness Rider'
    }
  ],
  creditCards: [
    {
      id: 'demo_cc_1',
      bank: 'HDFC Bank',
      cardName: 'Regalia Gold',
      last4: '4892',
      creditLimit: 500000,
      currentOutstanding: 42350,
      statementDate: '15',
      dueDate: '04',
      autoDebit: true,
      cardColor: 'gradient-hdfc'
    },
    {
      id: 'demo_cc_2',
      bank: 'ICICI Bank',
      cardName: 'Amazon Pay ICICI',
      last4: '9103',
      creditLimit: 350000,
      currentOutstanding: 18400,
      statementDate: '20',
      dueDate: '09',
      autoDebit: false,
      cardColor: 'gradient-icici'
    },
    {
      id: 'demo_cc_3',
      bank: 'SBI Card',
      cardName: 'SBI Cashback Card',
      last4: '3318',
      creditLimit: 200000,
      currentOutstanding: 8900,
      statementDate: '28',
      dueDate: '18',
      autoDebit: false,
      cardColor: 'gradient-sbi'
    }
  ],
  bills: [
    {
      id: 'demo_bill_1',
      month: '2026-08',
      title: 'Airtel Xstream Fiber Broadband',
      category: 'Broadband / WiFi',
      amount: 1179,
      dueDate: '2026-08-25',
      isPaid: false,
      autoPay: true
    },
    {
      id: 'demo_bill_2',
      month: '2026-08',
      title: 'Tata Power Electricity Bill',
      category: 'Electricity',
      amount: 3250,
      dueDate: '2026-08-16',
      isPaid: true,
      autoPay: false
    },
    {
      id: 'demo_bill_3',
      month: '2026-08',
      title: 'Piped Gas (MGL / IGL)',
      category: 'Utility',
      amount: 850,
      dueDate: '2026-08-28',
      isPaid: false,
      autoPay: false
    }
  ]
});

class Store {
  constructor() {
    this.data = this.load();
    this.listeners = [];
  }

  load() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Merge with initial template to ensure all schema fields exist
        const initial = getInitialData();
        return {
          ...initial,
          ...parsed,
          profile: { ...initial.profile, ...(parsed.profile || {}) },
          gdrive: { ...initial.gdrive, ...(parsed.gdrive || {}) }
        };
      }
    } catch (e) {
      console.error('Failed to load local storage data', e);
    }
    return getInitialData();
  }

  save() {
    this.data.lastUpdated = new Date().toISOString();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch (e) {
      console.error('Failed to save to local storage', e);
    }
    this.notify();
  }

  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  notify() {
    this.listeners.forEach(fn => fn(this.data));
  }

  getState() {
    return this.data;
  }

  // --- Expenses ---
  addExpense(item) {
    this.data.expenses.unshift(item);
    this.save();
  }

  updateExpense(id, updated) {
    const idx = this.data.expenses.findIndex(e => e.id === id);
    if (idx !== -1) {
      this.data.expenses[idx] = { ...this.data.expenses[idx], ...updated };
      this.save();
    }
  }

  deleteExpense(id) {
    this.data.expenses = this.data.expenses.filter(e => e.id !== id);
    this.save();
  }

  // --- Investments ---
  addInvestment(item) {
    this.data.investments.unshift(item);
    this.save();
  }

  updateInvestment(id, updated) {
    const idx = this.data.investments.findIndex(i => i.id === id);
    if (idx !== -1) {
      this.data.investments[idx] = { ...this.data.investments[idx], ...updated };
      this.save();
    }
  }

  deleteInvestment(id) {
    this.data.investments = this.data.investments.filter(i => i.id !== id);
    this.save();
  }

  // --- Insurance ---
  addInsurance(item) {
    this.data.insurance.unshift(item);
    this.save();
  }

  updateInsurance(id, updated) {
    const idx = this.data.insurance.findIndex(i => i.id === id);
    if (idx !== -1) {
      this.data.insurance[idx] = { ...this.data.insurance[idx], ...updated };
      this.save();
    }
  }

  deleteInsurance(id) {
    this.data.insurance = this.data.insurance.filter(i => i.id !== id);
    this.save();
  }

  // --- Credit Cards ---
  addCreditCard(card) {
    this.data.creditCards.push(card);
    this.save();
  }

  updateCreditCard(id, updated) {
    const idx = this.data.creditCards.findIndex(c => c.id === id);
    if (idx !== -1) {
      this.data.creditCards[idx] = { ...this.data.creditCards[idx], ...updated };
      this.save();
    }
  }

  deleteCreditCard(id) {
    this.data.creditCards = this.data.creditCards.filter(c => c.id !== id);
    this.save();
  }

  // --- Bills ---
  addBill(bill) {
    this.data.bills.unshift(bill);
    this.save();
  }

  updateBill(id, updated) {
    const idx = this.data.bills.findIndex(b => b.id === id);
    if (idx !== -1) {
      this.data.bills[idx] = { ...this.data.bills[idx], ...updated };
      this.save();
    }
  }

  toggleBillPaid(id) {
    const bill = this.data.bills.find(b => b.id === id);
    if (bill) {
      bill.isPaid = !bill.isPaid;
      this.save();
    }
  }

  deleteBill(id) {
    this.data.bills = this.data.bills.filter(b => b.id !== id);
    this.save();
  }

  // --- Settings & Profiles ---
  updateProfile(profileData) {
    this.data.profile = { ...this.data.profile, ...profileData };
    this.save();
  }

  updateGDriveConfig(gdriveData) {
    this.data.gdrive = { ...this.data.gdrive, ...gdriveData };
    this.save();
  }

  setMonthBudget(monthKey, budgetLimit, income) {
    if (!this.data.monthlyBudgets) this.data.monthlyBudgets = {};
    this.data.monthlyBudgets[monthKey] = {
      budgetLimit: Number(budgetLimit),
      income: Number(income)
    };
    this.save();
  }

  // --- Import / Export / Reset ---
  importData(jsonData) {
    if (typeof jsonData === 'string') {
      jsonData = JSON.parse(jsonData);
    }
    this.data = { ...getInitialData(), ...jsonData };
    this.save();
  }

  exportDataJSON() {
    return JSON.stringify(this.data, null, 2);
  }

  resetToDefault() {
    this.data = getInitialData();
    this.save();
  }
}

export const store = new Store();
