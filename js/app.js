// ==========================================
// 1. FORMATTERS & UTILITIES
// ==========================================
const formatINR = (amount, compact = false) => {
  if (isNaN(amount) || amount === null || amount === undefined) {
    return '₹0';
  }
  const num = Number(amount);
  if (compact) {
    const absNum = Math.abs(num);
    const sign = num < 0 ? '-' : '';
    if (absNum >= 10000000) return `${sign}₹${(absNum / 10000000).toFixed(2)} Cr`;
    if (absNum >= 100000) return `${sign}₹${(absNum / 100000).toFixed(2)} L`;
    if (absNum >= 1000) return `${sign}₹${(absNum / 1000).toFixed(1)} K`;
  }
  const hasDecimals = num % 1 !== 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
    minimumFractionDigits: hasDecimals ? 2 : 0
  }).format(num);
};

const formatDateIN = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }).format(date);
};

const formatMonthYear = (monthKey) => {
  if (!monthKey) {
    const now = new Date();
    return new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' }).format(now);
  }
  const parts = monthKey.split('-');
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1;
  const date = new Date(year, month, 1);
  return new Intl.DateTimeFormat('en-IN', {
    month: 'long',
    year: 'numeric'
  }).format(date);
};

const getCurrentMonthKey = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
};

const uid = () => {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 8);
};

// ==========================================
// 2. DATA STORE
// ==========================================
const STORAGE_KEY = 'm3_budget_tracker_data_v4';

const DEFAULT_CATEGORIES = {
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
    { id: 'cc_bill_payment', name: 'Credit Card Bill Payment', icon: 'credit_card', color: '#1a73e8' },
    { id: 'loan_emi_payment', name: 'Loans & EMI Payment', icon: 'account_balance', color: '#d93025' },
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

// Client ID Storage Key & Default Client ID
const DEFAULT_GOOGLE_CLIENT_ID = '956895325800-s89r4d6tagfosaagtbravg9ev39aff7c.apps.googleusercontent.com';
const CLIENT_ID_STORAGE_KEY = 'm3_budget_gdrive_client_id';
const AUTH_TOKEN_STORAGE_KEY = 'm3_budget_gdrive_token_v1';
const AUTH_USER_STORAGE_KEY = 'm3_budget_gdrive_user_v1';

const getInitialData = () => {
  const savedClientId = (window.APP_CONFIG && window.APP_CONFIG.GOOGLE_CLIENT_ID) || localStorage.getItem(CLIENT_ID_STORAGE_KEY) || DEFAULT_GOOGLE_CLIENT_ID;
  return {
    version: 5,
    lastUpdated: new Date().toISOString(),
    profile: {
      name: 'Family Primary',
      monthlyBudgetLimit: 0,
      monthlyIncome: 0
    },
    members: [
      { id: 'mem_1', name: 'Mayank (Admin)', email: 'mayankvrsh@gmail.com', role: 'Primary' }
    ],
    gdrive: {
      clientId: savedClientId,
      folderName: 'BudgetTracker_Sync',
      folderId: null,
      fileId: null,
      lastSyncTime: null,
      autoSync: true
    },
    categories: DEFAULT_CATEGORIES,
    monthlyBudgets: {},
    expenses: [],
    investments: [],
    insurance: [],
    creditCards: [],
    loans: [],
    bills: []
  };
};

class Store {
  constructor() {
    this.data = getInitialData();
    this.listeners = [];
    this.syncService = null;
    this.pendingSyncTimer = null;
  }

  setSyncService(syncService) {
    this.syncService = syncService;
  }

  load() {
    // In-memory data initialized with defaults
    return getInitialData();
  }

  save() {
    this.data.lastUpdated = new Date().toISOString();
    this.notify();

    // Trigger auto-sync to Google Drive on every data modification
    if (this.syncService && this.syncService.isAuthorized) {
      if (this.pendingSyncTimer) clearTimeout(this.pendingSyncTimer);
      this.pendingSyncTimer = setTimeout(() => {
        this.syncService.pushToDrive().catch(err => {
          console.warn('Background auto-push error:', err.message);
        });
      }, 500);
    }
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

  addLoan(loan) {
    if (!this.data.loans) this.data.loans = [];
    this.data.loans.push(loan);
    this.save();
  }

  updateLoan(id, updated) {
    if (!this.data.loans) this.data.loans = [];
    const idx = this.data.loans.findIndex(l => l.id === id);
    if (idx !== -1) {
      this.data.loans[idx] = { ...this.data.loans[idx], ...updated };
      this.save();
    }
  }

  deleteLoan(id) {
    if (!this.data.loans) this.data.loans = [];
    this.data.loans = this.data.loans.filter(l => l.id !== id);
    this.save();
  }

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

  addMember(member) {
    if (!this.data.members) this.data.members = [];
    this.data.members.push(member);
    this.save();
  }

  deleteMember(id) {
    if (this.data.members.length <= 1) return false;
    this.data.members = this.data.members.filter(m => m.id !== id);
    this.save();
    return true;
  }

  updateProfile(profileData) {
    this.data.profile = { ...this.data.profile, ...profileData };
    this.save();
  }

  updateGDriveConfig(gdriveData) {
    this.data.gdrive = { ...this.data.gdrive, ...gdriveData };
    if (gdriveData.clientId) {
      localStorage.setItem(CLIENT_ID_STORAGE_KEY, gdriveData.clientId);
    }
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

  importData(jsonData) {
    if (typeof jsonData === 'string') {
      jsonData = JSON.parse(jsonData);
    }
    const currentClientId = this.data.gdrive?.clientId || localStorage.getItem(CLIENT_ID_STORAGE_KEY) || '';
    this.data = { ...getInitialData(), ...jsonData };
    if (currentClientId && !this.data.gdrive.clientId) {
      this.data.gdrive.clientId = currentClientId;
    }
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

// ==========================================
// 3. GOOGLE DRIVE SYNC SERVICE
// ==========================================
const DRIVE_FILE_NAME = 'm3_budget_tracker_backup.json';
const DRIVE_FOLDER_MIME = 'application/vnd.google-apps.folder';

class GDriveSyncService {
  constructor(store) {
    this.store = store;
    this.tokenClient = null;
    this.accessToken = localStorage.getItem(AUTH_TOKEN_STORAGE_KEY) || null;
    this.isAuthorized = !!this.accessToken;
    
    // Load saved user info
    try {
      const savedUser = JSON.parse(localStorage.getItem(AUTH_USER_STORAGE_KEY) || '{}');
      this.userEmail = savedUser.email || null;
      this.userName = savedUser.name || null;
    } catch (_) {
      this.userEmail = null;
      this.userName = null;
    }
    
    this.syncStatusListeners = [];
  }

  onStatusChange(listener) {
    this.syncStatusListeners.push(listener);
  }

  notifyStatus(status) {
    this.syncStatusListeners.forEach(fn => fn(status));
  }

  initGIS(clientId) {
    if (!window.google || !window.google.accounts) {
      return false;
    }
    if (!clientId) {
      return false;
    }
    try {
      this.tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: 'https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email',
        callback: async (tokenResponse) => {
          if (tokenResponse && tokenResponse.access_token) {
            this.accessToken = tokenResponse.access_token;
            this.isAuthorized = true;
            localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, this.accessToken);
            await this.fetchUserProfile(this.accessToken);
            this.notifyStatus({ state: 'connected', message: `Connected (${this.userEmail || 'Google Drive'})` });
          } else {
            this.notifyStatus({ state: 'error', message: 'Google sign-in cancelled' });
          }
        },
      });
      return true;
    } catch (e) {
      console.error('GIS Error', e);
      return false;
    }
  }

  async fetchUserProfile(token) {
    try {
      const res = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const profile = await res.json();
        this.userEmail = profile.email;
        this.userName = profile.name;
        localStorage.setItem(AUTH_USER_STORAGE_KEY, JSON.stringify({ email: this.userEmail, name: this.userName }));
      }
    } catch (e) {
      console.warn('Could not fetch user profile details', e);
    }
  }

  async requestAuth() {
    return new Promise((resolve, reject) => {
      const gdrive = this.store.getState().gdrive;
      const clientId = gdrive.clientId || localStorage.getItem(CLIENT_ID_STORAGE_KEY) || (window.APP_CONFIG && window.APP_CONFIG.GOOGLE_CLIENT_ID);
      if (!clientId) {
        reject(new Error('Google Client ID is missing. Please enter your Google OAuth Client ID.'));
        return;
      }
      if (!window.google || !window.google.accounts) {
        reject(new Error('Google Identity Services library is not loaded. Check internet connection.'));
        return;
      }
      if (!this.tokenClient) {
        const ok = this.initGIS(clientId);
        if (!ok) {
          reject(new Error('Failed to initialize Google Auth client.'));
          return;
        }
      }
      this.tokenClient.callback = async (tokenResponse) => {
        if (tokenResponse && tokenResponse.access_token) {
          this.accessToken = tokenResponse.access_token;
          this.isAuthorized = true;
          localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, this.accessToken);
          await this.fetchUserProfile(this.accessToken);
          this.notifyStatus({ state: 'connected', message: `Connected (${this.userEmail || 'Google Drive'})` });
          resolve(this.accessToken);
        } else {
          reject(new Error('Google authorization cancelled by user.'));
        }
      };
      this.tokenClient.requestAccessToken({ prompt: '' });
    });
  }

  clearAuth() {
    this.accessToken = null;
    this.isAuthorized = false;
    this.userEmail = null;
    this.userName = null;
    localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
    localStorage.removeItem(AUTH_USER_STORAGE_KEY);
  }

  async ensureToken() {
    if (this.accessToken) return this.accessToken;
    return await this.requestAuth();
  }

  async getOrCreateFolder(folderName = 'BudgetTracker_Sync') {
    const token = await this.ensureToken();
    const searchUrl = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(
      `name='${folderName}' and mimeType='${DRIVE_FOLDER_MIME}' and trashed=false`
    )}&fields=files(id, name)`;

    const res = await fetch(searchUrl, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    if (data.files && data.files.length > 0) {
      return data.files[0].id;
    }

    const createRes = await fetch('https://www.googleapis.com/drive/v3/files', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: folderName,
        mimeType: DRIVE_FOLDER_MIME
      })
    });
    const createData = await createRes.json();
    return createData.id;
  }

  async findBackupFile(folderId) {
    const token = await this.ensureToken();
    const query = folderId
      ? `name='${DRIVE_FILE_NAME}' and '${folderId}' in parents and trashed=false`
      : `name='${DRIVE_FILE_NAME}' and trashed=false`;

    const searchUrl = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(query)}&fields=files(id, name, modifiedTime)`;
    const res = await fetch(searchUrl, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    if (data.files && data.files.length > 0) {
      return data.files[0];
    }
    return null;
  }

  async pushToDrive() {
    this.notifyStatus({ state: 'syncing', message: 'Syncing to Google Drive...' });
    try {
      const token = await this.ensureToken();
      const folderName = this.store.getState().gdrive.folderName || 'BudgetTracker_Sync';
      const folderId = await this.getOrCreateFolder(folderName);
      const existingFile = await this.findBackupFile(folderId);

      const content = this.store.exportDataJSON();
      const metadata = {
        name: DRIVE_FILE_NAME,
        mimeType: 'application/json',
        parents: existingFile ? undefined : [folderId]
      };

      const form = new FormData();
      form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
      form.append('file', new Blob([content], { type: 'application/json' }));

      let uploadUrl = 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart';
      let method = 'POST';

      if (existingFile) {
        uploadUrl = `https://www.googleapis.com/upload/drive/v3/files/${existingFile.id}?uploadType=multipart`;
        method = 'PATCH';
      }

      const res = await fetch(uploadUrl, {
        method: method,
        headers: { Authorization: `Bearer ${token}` },
        body: form
      });

      if (!res.ok) throw new Error(`Google Drive upload error (Status: ${res.status})`);
      const fileData = await res.json();

      // Update sync metadata in memory without calling save() to prevent infinite sync recursion
      this.store.getState().gdrive.folderId = folderId;
      this.store.getState().gdrive.fileId = fileData.id;
      this.store.getState().gdrive.lastSyncTime = new Date().toISOString();

      this.notifyStatus({
        state: 'success',
        message: `Synced to Drive at ${new Date().toLocaleTimeString('en-IN')}`
      });
      return true;
    } catch (err) {
      this.notifyStatus({ state: 'error', message: err.message });
      throw err;
    }
  }

  async pullFromDrive() {
    this.notifyStatus({ state: 'syncing', message: 'Pulling backup from Google Drive...' });
    try {
      const token = await this.ensureToken();
      const folderName = this.store.getState().gdrive.folderName || 'BudgetTracker_Sync';
      const folderId = await this.getOrCreateFolder(folderName);
      const existingFile = await this.findBackupFile(folderId);

      if (!existingFile) {
        this.notifyStatus({
          state: 'success',
          message: `Connected (${this.userEmail || 'Google Drive'})`
        });
        return false;
      }

      const downloadUrl = `https://www.googleapis.com/drive/v3/files/${existingFile.id}?alt=media`;
      const res = await fetch(downloadUrl, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error(`Download failed with status ${res.status}`);

      const jsonData = await res.json();
      
      // Import directly into store without triggering push
      const currentClientId = this.store.getState().gdrive?.clientId || (window.APP_CONFIG && window.APP_CONFIG.GOOGLE_CLIENT_ID) || DEFAULT_GOOGLE_CLIENT_ID;
      this.store.data = { ...getInitialData(), ...jsonData };
      this.store.data.gdrive.folderId = folderId;
      this.store.data.gdrive.fileId = existingFile.id;
      this.store.data.gdrive.lastSyncTime = new Date().toISOString();
      if (currentClientId) {
        this.store.data.gdrive.clientId = currentClientId;
      }
      this.store.notify();

      this.notifyStatus({
        state: 'success',
        message: `Restored from Drive at ${new Date().toLocaleTimeString('en-IN')}`
      });
      return true;
    } catch (err) {
      this.notifyStatus({ state: 'error', message: err.message });
      throw err;
    }
  }
}

class BudgetApp {
  constructor() {
    this.store = new Store();
    this.gdriveService = new GDriveSyncService(this.store);
    this.store.setSyncService(this.gdriveService);
    this.selectedMonth = getCurrentMonthKey();
    this.activeTab = 'dashboard';
    this.contentContainer = document.getElementById('main-content-viewport');
    
    // Persistent auth state check
    this.isAuthenticated = this.gdriveService.isAuthorized;

    this.init();
  }

  init() {
    this.selectedMember = 'ALL';

    // 1. Setup Month Picker with valid format (YYYY-MM)
    const monthPicker = document.getElementById('global-month-picker');
    if (monthPicker) {
      monthPicker.value = this.selectedMonth;
      monthPicker.addEventListener('change', (e) => {
        if (e.target.value) {
          this.selectedMonth = e.target.value;
          this.refreshCurrentView();
        }
      });
    }

    // 1.1 Setup Member Picker
    this.updateMemberPickerOptions();
    const memberPicker = document.getElementById('global-member-picker');
    if (memberPicker) {
      memberPicker.addEventListener('change', (e) => {
        this.selectedMember = e.target.value;
        this.refreshCurrentView();
      });
    }

    // 2. Setup Navigation Click Handlers (Sidebar + Mobile Bottom Nav)
    document.querySelectorAll('[data-tab]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const tab = btn.getAttribute('data-tab');
        if (tab) {
          this.switchTab(tab);
        }
      });
    });

    // 3. Setup Sync Status Indicator
    const syncDot = document.getElementById('global-sync-dot');
    const syncText = document.getElementById('global-sync-text');
    this.gdriveService.onStatusChange((status) => {
      if (syncText) syncText.textContent = status.message || status.state;
      if (syncDot) {
        syncDot.className = 'sync-dot ' + (status.state === 'connected' || status.state === 'success' ? 'synced' : status.state === 'syncing' ? 'syncing' : '');
      }
      this.updateHeaderProfile();
    });

    // 4. Quick Sync Header Button
    document.getElementById('btn-header-sync')?.addEventListener('click', () => {
      const clientId = this.getClientId();
      if (!clientId) {
        this.showLoginOverlay('Please configure your Google OAuth Client ID first');
      } else {
        this.gdriveService.pushToDrive()
          .then(() => this.showToast('Data synced to Google Drive folder!'))
          .catch(err => this.showToast(err.message, true));
      }
    });

    // 5. Setup Sign Out & Lock Action
    document.getElementById('btn-header-logout')?.addEventListener('click', () => {
      this.gdriveService.clearAuth();
      this.store.resetToDefault();
      localStorage.removeItem(STORAGE_KEY);
      this.isAuthenticated = false;
      this.showLoginOverlay('Signed out. Please sign in again with Google to unlock your cloud data.');
      this.showToast('Signed out & data locked');
      this.updateHeaderProfile();
    });

    // 6. Setup Login Overlay Handlers
    this.setupLoginOverlay();

    // 7. Auto Initialize GIS if Client ID is configured
    const clientId = this.getClientId();
    if (clientId) {
      setTimeout(() => {
        this.gdriveService.initGIS(clientId);
      }, 300);
    }

    // 8. If already authenticated from previous session, restore profile & background sync
    if (this.isAuthenticated) {
      this.unlockApp();
      // Optional gentle background pull from Google Drive
      setTimeout(() => {
        this.gdriveService.pullFromDrive()
          .then(() => {
            this.render();
          })
          .catch(e => console.info('Background sync check:', e.message));
      }, 1000);
    }

    this.setupModals();
    this.render();
  }

  getClientId() {
    // 1. Priority to GitHub Secrets (window.APP_CONFIG.GOOGLE_CLIENT_ID)
    if (window.APP_CONFIG && window.APP_CONFIG.GOOGLE_CLIENT_ID) {
      return window.APP_CONFIG.GOOGLE_CLIENT_ID;
    }
    // 2. Next check store state or local storage
    const stored = this.store.getState().gdrive?.clientId || localStorage.getItem(CLIENT_ID_STORAGE_KEY);
    if (stored) return stored;

    // 3. Fallback to baked-in default
    return DEFAULT_GOOGLE_CLIENT_ID;
  }

  setupLoginOverlay() {
    const overlay = document.getElementById('login-screen-overlay');
    const clientIdInput = document.getElementById('login-client-id-input');
    const saveClientBtn = document.getElementById('btn-save-login-client-id');
    const googleLoginBtn = document.getElementById('btn-google-login-action');
    const offlineBtn = document.getElementById('btn-offline-mode-action');
    const statusMsg = document.getElementById('login-status-msg');

    const currentClientId = this.getClientId();
    if (clientIdInput) clientIdInput.value = currentClientId;

    // Hide manual config box completely because default Client ID is already configured
    const configDetails = overlay?.querySelector('details');
    if (currentClientId && configDetails) {
      configDetails.style.display = 'none';
      if (statusMsg && !this.isAuthenticated) {
        statusMsg.textContent = 'Click below to sign in with your Google account and load your data.';
      }
    }

    saveClientBtn?.addEventListener('click', () => {
      const val = clientIdInput.value.trim();
      if (val) {
        this.store.updateGDriveConfig({ clientId: val });
        this.gdriveService.initGIS(val);
        this.showToast('OAuth Client ID saved permanently');
        if (statusMsg) statusMsg.textContent = 'Client ID saved! Click "Sign in with Google" to unlock.';
      }
    });

    googleLoginBtn?.addEventListener('click', async () => {
      const cid = this.getClientId() || clientIdInput?.value.trim();
      if (!cid) {
        alert('Please enter and save your Google Cloud OAuth Client ID in the configuration box below.');
        return;
      }
      try {
        if (statusMsg) statusMsg.textContent = 'Authenticating with Google...';
        await this.gdriveService.requestAuth();
        if (statusMsg) statusMsg.textContent = 'Loading and syncing your Google Drive data...';
        
        // Auto-pull existing backup if present in Google Drive
        try {
          await this.gdriveService.pullFromDrive();
          this.showToast('Welcome back! Cloud data loaded from Google Drive');
        } catch (pullErr) {
          console.info('No previous cloud backup found, starting fresh session:', pullErr.message);
          // Initial push to cloud
          try { await this.gdriveService.pushToDrive(); } catch (_) {}
        }

        this.unlockApp();
      } catch (err) {
        if (statusMsg) statusMsg.textContent = 'Sign-in error: ' + err.message;
        this.showToast(err.message, true);
      }
    });

    offlineBtn?.addEventListener('click', () => {
      this.unlockApp();
      this.showToast('Continuing in Offline Mode');
    });

    // Check if session was already active; otherwise show login screen
    if (!this.isAuthenticated) {
      this.showLoginOverlay();
    }
  }

  showLoginOverlay(message = null) {
    const overlay = document.getElementById('login-screen-overlay');
    const statusMsg = document.getElementById('login-status-msg');
    if (message && statusMsg) statusMsg.textContent = message;
    if (overlay) overlay.classList.remove('hidden');
  }

  unlockApp() {
    this.isAuthenticated = true;
    const overlay = document.getElementById('login-screen-overlay');
    if (overlay) overlay.classList.add('hidden');
    this.updateMemberPickerOptions();
    this.updateHeaderProfile();
    this.render();
  }

  updateHeaderProfile() {
    const avatar = document.getElementById('header-user-avatar');
    const email = this.gdriveService.userEmail;
    const name = this.gdriveService.userName || this.store.getState().profile.name || 'User';
    if (avatar) {
      avatar.textContent = name.charAt(0).toUpperCase();
      avatar.title = email ? `${name} (${email})` : name;
    }
  }

  updateMemberPickerOptions() {
    const memberPicker = document.getElementById('global-member-picker');
    if (!memberPicker) return;
    const members = this.store.getState().members || [{ id: 'mem_1', name: 'Primary' }];
    memberPicker.innerHTML = `<option value="ALL">Family (All Members)</option>` + 
      members.map(m => `<option value="${m.id}" ${this.selectedMember === m.id ? 'selected' : ''}>👤 ${m.name}</option>`).join('');
  }

  switchTab(tab) {
    this.activeTab = tab;
    document.querySelectorAll('[data-tab]').forEach(el => {
      if (el.getAttribute('data-tab') === tab) {
        el.classList.add('active');
      } else {
        el.classList.remove('active');
      }
    });
    this.render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  refreshCurrentView() {
    this.render();
  }

  showToast(message, isError = false) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    if (isError) toast.style.background = 'var(--md-sys-color-error)';
    toast.innerHTML = `
      <span class="material-symbols-rounded" style="font-size: 18px;">${isError ? 'error' : 'check_circle'}</span>
      <span>${message}</span>
    `;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      setTimeout(() => toast.remove(), 300);
    }, 3200);
  }

  render() {
    if (!this.contentContainer) return;
    switch (this.activeTab) {
      case 'dashboard':
        this.renderDashboard();
        break;
      case 'expenses':
        this.renderExpenses();
        break;
      case 'investments':
        this.renderInvestments();
        break;
      case 'insurance':
        this.renderInsurance();
        break;
      case 'cards-bills':
        this.renderCardsBills();
        break;
      case 'loans':
        this.renderLoans();
        break;
      case 'settings':
        this.renderSettings();
        break;
      default:
        this.renderDashboard();
    }
  }

  // --- 1. DASHBOARD VIEW ---
  renderDashboard() {
    const state = this.store.getState();
    let monthExpenses = (state.expenses || []).filter(e => e.month === this.selectedMonth);
    let monthInvestments = (state.investments || []).filter(i => i.month === this.selectedMonth);
    let bills = (state.bills || []).filter(b => b.month === this.selectedMonth);
    let creditCards = state.creditCards || [];

    if (this.selectedMember && this.selectedMember !== 'ALL') {
      monthExpenses = monthExpenses.filter(e => e.memberId === this.selectedMember);
      creditCards = creditCards.filter(c => c.memberId === this.selectedMember);
    }

    const monthlyIncome = state.monthlyBudgets?.[this.selectedMonth]?.income || state.profile.monthlyIncome || 0;
    const budgetLimit = state.monthlyBudgets?.[this.selectedMonth]?.budgetLimit || state.profile.monthlyBudgetLimit || 0;

    const totalExpenses = monthExpenses.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const totalInvestments = monthInvestments.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const totalCreditOutstanding = creditCards.reduce((sum, c) => sum + Number(c.currentOutstanding || 0), 0);
    const totalCreditLimit = creditCards.reduce((sum, c) => sum + Number(c.creditLimit || 0), 0);
    const creditUtilizationPct = totalCreditLimit > 0 ? ((totalCreditOutstanding / totalCreditLimit) * 100).toFixed(1) : 0;

    const netSavings = monthlyIncome - (totalExpenses + totalInvestments);
    const savingsRate = monthlyIncome > 0 ? (((monthlyIncome - totalExpenses) / monthlyIncome) * 100).toFixed(1) : 0;
    const budgetUtilizationPct = budgetLimit > 0 ? Math.min(100, ((totalExpenses / budgetLimit) * 100)).toFixed(1) : 0;

    // Categories Breakdown
    const categoryTotals = {};
    monthExpenses.forEach(exp => {
      categoryTotals[exp.categoryId] = (categoryTotals[exp.categoryId] || 0) + Number(exp.amount || 0);
    });
    const categoriesList = state.categories.expenses;
    const sortedCategories = Object.keys(categoryTotals).map(catId => {
      const cat = categoriesList.find(c => c.id === catId) || { name: catId, color: '#5f6368', icon: 'category' };
      return {
        ...cat,
        total: categoryTotals[catId],
        percent: totalExpenses > 0 ? ((categoryTotals[catId] / totalExpenses) * 100).toFixed(1) : 0
      };
    }).sort((a, b) => b.total - a.total);

    const unpaidBills = bills.filter(b => !b.isPaid);
    const unpaidBillsTotal = unpaidBills.reduce((sum, b) => sum + Number(b.amount || 0), 0);

    const memberName = (this.selectedMember && this.selectedMember !== 'ALL')
      ? (state.members || []).find(m => m.id === this.selectedMember)?.name || 'Member'
      : 'Family Overview';

    this.contentContainer.innerHTML = `
      <div class="section-header">
        <div>
          <h1 class="page-title">${memberName}</h1>
          <p class="page-subtitle">Monthly tracking for <strong>${formatMonthYear(this.selectedMonth)}</strong></p>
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
          <div class="kpi-subtext">Estimated Inflow</div>
        </div>

        <div class="kpi-card kpi-red">
          <div class="kpi-header">
            <span class="kpi-label">Expenses</span>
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
          <div class="kpi-subtext">Compounding this month</div>
        </div>

        <div class="kpi-card ${creditUtilizationPct > 30 ? 'kpi-amber' : 'kpi-purple'}">
          <div class="kpi-header">
            <span class="kpi-label">Cards & Wallet Dues</span>
            <div class="kpi-icon"><span class="material-symbols-rounded">credit_card</span></div>
          </div>
          <div class="kpi-value">${formatINR(totalCreditOutstanding)}</div>
          <div class="kpi-subtext">${creditUtilizationPct}% utilization ${creditUtilizationPct > 30 ? '⚠️ High' : '✅ Optimal'}</div>
        </div>
      </div>

      <!-- Dashboard Two Column Grid -->
      <div class="dashboard-grid">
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

            <div style="display: flex; justify-content: space-between; margin-top: 12px; font-size: 13px; color: var(--md-sys-color-on-surface-variant); flex-wrap: wrap; gap: 8px;">
              <span>Savings Rate: <strong>${savingsRate}%</strong></span>
              <span>Available Budget Left: <strong>${formatINR(Math.max(0, budgetLimit - totalExpenses))}</strong></span>
              <span>Projected Free Cash: <strong>${formatINR(netSavings)}</strong></span>
            </div>
          </div>

          <!-- Category Breakdown -->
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
                <div class="empty-title">No expenses recorded for ${formatMonthYear(this.selectedMonth)}</div>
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

        <div>
          <!-- Pending Bills Checklist -->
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

          <!-- Cards Summary -->
          <div class="card-panel">
            <div class="card-panel-header">
              <div class="card-panel-title">
                <span class="material-symbols-rounded" style="color: var(--md-sys-color-primary)">credit_card</span>
                Cards & Wallets Overview
              </div>
            </div>
            <div style="display: flex; flex-direction: column; gap: 10px;">
              ${creditCards.slice(0, 3).map(card => {
                const util = card.creditLimit > 0 ? ((card.currentOutstanding / card.creditLimit) * 100).toFixed(0) : 0;
                return `
                  <div style="border: 1px solid var(--md-sys-color-outline-variant); border-radius: var(--shape-corner-md); padding: 12px; background: var(--md-sys-color-surface-container-low);">
                    <div style="display: flex; justify-content: space-between; font-size: 13px; font-weight: 600;">
                      <span>${card.bank} ${card.cardName}</span>
                      <span>Avail: ${formatINR(card.availableLimit !== undefined ? card.availableLimit : (card.creditLimit - (card.currentOutstanding || 0)))}</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; font-size: 11px; color: var(--md-sys-color-on-surface-variant); margin-top: 4px;">
                      <span>Limit: ${formatINR(card.creditLimit, true)}</span>
                      <span style="color: ${util > 30 ? 'var(--color-inr-red)' : 'var(--color-inr-green)'}; font-weight: 600;">Dues: ${formatINR(card.currentOutstanding || 0)} (${util}% used)</span>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('btn-quick-add-expense')?.addEventListener('click', () => this.openExpenseModal());
    document.getElementById('btn-edit-month-budget')?.addEventListener('click', () => this.openBudgetLimitModal());
    this.contentContainer.querySelectorAll('.dash-bill-check').forEach(chk => {
      chk.addEventListener('change', (e) => {
        const id = e.target.dataset.id;
        this.store.toggleBillPaid(id);
        this.showToast('Bill status updated');
        this.render();
      });
    });
  }

  // --- 2. EXPENSES VIEW ---
  renderExpenses() {
    const state = this.store.getState();
    let expenses = (state.expenses || []).filter(e => e.month === this.selectedMonth);
    if (this.selectedMember && this.selectedMember !== 'ALL') {
      expenses = expenses.filter(e => e.memberId === this.selectedMember);
    }
    const categories = state.categories.expenses;
    const members = state.members || [];
    const totalExpenses = expenses.reduce((sum, item) => sum + Number(item.amount || 0), 0);

    this.contentContainer.innerHTML = `
      <div class="section-header">
        <div>
          <h1 class="page-title">House & Living Expenses</h1>
          <p class="page-subtitle">Track rent, groceries, domestic help, utilities, and Amazon Pay / UPI spending for ${formatMonthYear(this.selectedMonth)}</p>
        </div>
        <div style="display: flex; gap: 8px;">
          <button class="btn btn-primary" id="btn-add-expense-modal">
            <span class="material-symbols-rounded">add</span> Add New Expense
          </button>
        </div>
      </div>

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

      <div class="card-panel" style="padding: 0; overflow: hidden;">
        ${expenses.length === 0 ? `
          <div class="empty-state">
            <span class="material-symbols-rounded">receipt_long</span>
            <div class="empty-title">No expenses recorded for this selection</div>
            <p>Start recording your expenses by clicking "+ Add New Expense".</p>
          </div>
        ` : `
          <div class="table-responsive">
            <table class="m3-table" id="expenses-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Member / User</th>
                  <th>Payment Mode</th>
                  <th>Notes</th>
                  <th style="text-align: right;">Amount (₹)</th>
                  <th style="text-align: center;">Actions</th>
                </tr>
              </thead>
              <tbody>
                ${expenses.map(item => {
                  const cat = categories.find(c => c.id === item.categoryId) || { name: item.categoryId, icon: 'category', color: '#5f6368' };
                  const mem = members.find(m => m.id === item.memberId);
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
                      <td>
                        ${mem ? `<span class="chip chip-neutral" style="font-size: 11px;">👤 ${mem.name}</span>` : '<span style="color: var(--md-sys-color-outline);">-</span>'}
                      </td>
                      <td>
                        ${(() => {
                          if (item.categoryId === 'loan_emi_payment' && item.cardId) {
                            const loan = (state.loans || []).find(l => l.id === item.cardId);
                            return `<span class="chip chip-danger" title="${loan ? loan.name : 'Loan'}">🏦 ${loan ? loan.name : 'Loan EMI'}</span>`;
                          }
                          if ((item.paymentMode === 'Credit Card' || item.paymentMode === 'Amazon Pay Wallet' || item.categoryId === 'cc_bill_payment') && item.cardId) {
                            const card = (state.creditCards || []).find(c => c.id === item.cardId);
                            if (card) {
                              const isAmazon = (card.bank || '').toLowerCase().includes('amazon') || (card.cardName || '').toLowerCase().includes('amazon') || card.cardColor === 'gradient-amazon';
                              return `<span class="chip ${isAmazon ? 'chip-warning' : 'chip-neutral'}" title="${card.bank} ${card.cardName}">💳 ${card.cardName || card.bank} (${card.last4 ? `••${card.last4}` : 'Card'})</span>`;
                            }
                          }
                          return `<span class="chip ${item.paymentMode === 'Amazon Pay Wallet' ? 'chip-warning' : 'chip-neutral'}">${item.paymentMode || 'UPI'}</span>`;
                        })()}
                      </td>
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

    document.getElementById('btn-add-expense-modal')?.addEventListener('click', () => this.openExpenseModal());
    document.getElementById('expense-category-filter')?.addEventListener('change', (e) => {
      const selected = e.target.value;
      const rows = this.contentContainer.querySelectorAll('#expenses-table tbody tr');
      rows.forEach(row => {
        row.style.display = (selected === 'ALL' || row.dataset.category === selected) ? '' : 'none';
      });
    });

    this.contentContainer.querySelectorAll('.btn-delete-expense').forEach(btn => {
      btn.addEventListener('click', () => {
        if (confirm('Delete this expense?')) {
          this.store.deleteExpense(btn.dataset.id);
          this.showToast('Expense removed');
          this.render();
        }
      });
    });

    this.contentContainer.querySelectorAll('.btn-edit-expense').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = this.store.getState().expenses.find(e => e.id === btn.dataset.id);
        if (item) this.openExpenseModal(item);
      });
    });
  }

  // --- 3. INVESTMENTS VIEW ---
  renderInvestments() {
    const state = this.store.getState();
    const allInvestments = state.investments || [];
    const monthInvestments = allInvestments.filter(i => i.month === this.selectedMonth);
    const categories = state.categories.investments;

    // Monthly SIP / Inflow total for selected month
    const totalMonthlySIP = monthInvestments.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    
    // Total Cumulative Asset Value across all holdings (taking latest portfolioValue per holding/asset)
    const totalPortfolioEst = allInvestments.reduce((sum, item) => {
      const val = (item.portfolioValue !== null && item.portfolioValue !== undefined && item.portfolioValue !== '')
        ? Number(item.portfolioValue)
        : Number(item.amount || 0);
      return sum + val;
    }, 0);

    // Group assets by category for asset allocation overview
    const assetAllocation = {};
    allInvestments.forEach(item => {
      const val = (item.portfolioValue !== null && item.portfolioValue !== undefined && item.portfolioValue !== '')
        ? Number(item.portfolioValue)
        : Number(item.amount || 0);
      assetAllocation[item.type] = (assetAllocation[item.type] || 0) + val;
    });

    this.contentContainer.innerHTML = `
      <div class="section-header">
        <div>
          <h1 class="page-title">Investments & Wealth Portfolio</h1>
          <p class="page-subtitle">Segregated Asset Corpus vs Monthly SIPs with live auto-calculations for <strong>${formatMonthYear(this.selectedMonth)}</strong></p>
        </div>
        <div style="display: flex; gap: 8px;">
          <button class="btn btn-primary" id="btn-add-investment-modal">
            <span class="material-symbols-rounded">add</span> Add Investment / Asset
          </button>
        </div>
      </div>

      <!-- Segregated Wealth KPI Summary Cards -->
      <div class="kpi-grid">
        <div class="kpi-card kpi-blue">
          <div class="kpi-header">
            <span class="kpi-label">Total Asset Valuation (Corpus)</span>
            <div class="kpi-icon"><span class="material-symbols-rounded">account_balance</span></div>
          </div>
          <div class="kpi-value">${formatINR(totalPortfolioEst)}</div>
          <div class="kpi-subtext">${formatINR(totalPortfolioEst, true)} Total Net Wealth</div>
        </div>

        <div class="kpi-card kpi-green">
          <div class="kpi-header">
            <span class="kpi-label">Monthly SIP Inflow (${formatMonthYear(this.selectedMonth)})</span>
            <div class="kpi-icon"><span class="material-symbols-rounded">savings</span></div>
          </div>
          <div class="kpi-value">${formatINR(totalMonthlySIP)}</div>
          <div class="kpi-subtext">Active investments this month</div>
        </div>

        <div class="kpi-card kpi-purple">
          <div class="kpi-header">
            <span class="kpi-label">Total Holdings & Assets</span>
            <div class="kpi-icon"><span class="material-symbols-rounded">pie_chart</span></div>
          </div>
          <div class="kpi-value">${allInvestments.length}</div>
          <div class="kpi-subtext">${monthInvestments.length} active in ${formatMonthYear(this.selectedMonth)}</div>
        </div>
      </div>

      <!-- Asset Allocation Meter -->
      ${totalPortfolioEst > 0 ? `
        <div class="card-panel" style="padding: 16px 20px; margin-bottom: 20px; background: var(--md-sys-color-surface-container-low);">
          <div style="font-size: 13px; font-weight: 700; color: var(--md-sys-color-on-surface); margin-bottom: 10px; display: flex; justify-content: space-between;">
            <span>Asset Class Allocation Breakdown</span>
            <span>Total: ${formatINR(totalPortfolioEst)}</span>
          </div>
          <div style="display: flex; height: 12px; border-radius: 6px; overflow: hidden; gap: 2px; margin-bottom: 12px;">
            ${Object.keys(assetAllocation).map(type => {
              const cat = categories.find(c => c.id === type) || { color: '#1a73e8' };
              const pct = ((assetAllocation[type] / totalPortfolioEst) * 100).toFixed(1);
              return `<div style="width: ${pct}%; background-color: ${cat.color};" title="${type}: ${pct}% (${formatINR(assetAllocation[type])})"></div>`;
            }).join('')}
          </div>
          <div style="display: flex; flex-wrap: wrap; gap: 12px; font-size: 12px;">
            ${Object.keys(assetAllocation).map(type => {
              const cat = categories.find(c => c.id === type) || { name: type, color: '#1a73e8' };
              const pct = ((assetAllocation[type] / totalPortfolioEst) * 100).toFixed(1);
              return `
                <div style="display: flex; align-items: center; gap: 6px;">
                  <span style="display: inline-block; width: 10px; height: 10px; border-radius: 50%; background-color: ${cat.color};"></span>
                  <span style="font-weight: 500;">${cat.name}:</span>
                  <strong style="color: var(--md-sys-color-on-surface);">${formatINR(assetAllocation[type])} (${pct}%)</strong>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      ` : ''}

      <!-- Detailed Segregated Table -->
      <div class="card-panel" style="padding: 0; overflow: hidden;">
        <div style="padding: 16px 20px; border-bottom: 1px solid var(--md-sys-color-outline-variant); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px;">
          <div>
            <div style="font-size: 16px; font-weight: 700; color: var(--md-sys-color-on-surface);">Portfolio Holdings & Monthly Inflows</div>
            <div style="font-size: 12px; color: var(--md-sys-color-on-surface-variant);">Monthly SIP Inflow is tagged to the chosen budget month, while Total Asset Value tracks overall wealth.</div>
          </div>
        </div>

        ${allInvestments.length === 0 ? `
          <div class="empty-state">
            <span class="material-symbols-rounded">trending_up</span>
            <div class="empty-title">No investment or asset records found</div>
            <p>Add your Mutual Fund SIPs, Stocks, PPF, EPF, NPS, Fixed Deposits or Real Estate holdings.</p>
          </div>
        ` : `
          <div class="table-responsive">
            <table class="m3-table">
              <thead>
                <tr>
                  <th>Holding / Asset Name</th>
                  <th>Asset Type</th>
                  <th>Platform / Broker</th>
                  <th>Target Month</th>
                  <th style="text-align: right;">Monthly Inflow / SIP (₹)</th>
                  <th style="text-align: right;">Total Asset Value (₹)</th>
                  <th style="text-align: center;">Actions</th>
                </tr>
              </thead>
              <tbody>
                ${allInvestments.map(item => {
                  const cat = categories.find(c => c.id === item.type) || { name: item.type, icon: 'trending_up', color: '#1e8e3e' };
                  const isCurrentMonth = item.month === this.selectedMonth;
                  return `
                    <tr style="${isCurrentMonth ? 'background-color: rgba(66, 133, 244, 0.04);' : ''}">
                      <td style="font-weight: 600;">
                        <div>${item.name}</div>
                        <div style="font-size: 11px; color: var(--md-sys-color-on-surface-variant); font-weight: normal;">${formatDateIN(item.date)}</div>
                      </td>
                      <td>
                        <span class="chip" style="background-color: ${cat.color}15; color: ${cat.color}; font-weight: 600;">
                          <span class="material-symbols-rounded" style="font-size: 14px;">${cat.icon}</span>
                          ${cat.name}
                        </span>
                      </td>
                      <td><span class="chip chip-neutral">${item.platform || 'Direct'}</span></td>
                      <td>
                        <span class="chip ${isCurrentMonth ? 'chip-success' : 'chip-neutral'}" style="font-size: 11px;">
                          ${item.month ? formatMonthYear(item.month) : formatMonthYear(this.selectedMonth)}
                        </span>
                      </td>
                      <td style="text-align: right; font-weight: 700; color: var(--color-inr-green); font-size: 14px;">
                        ${item.amount ? `+${formatINR(item.amount)}` : '-'}
                      </td>
                      <td style="text-align: right; font-weight: 700; color: var(--color-inr-blue); font-size: 15px;">
                        ${item.portfolioValue ? formatINR(item.portfolioValue) : (item.amount ? formatINR(item.amount) : '-')}
                      </td>
                      <td style="text-align: center; white-space: nowrap;">
                        <button class="btn-icon btn-edit-investment" data-id="${item.id}" title="Edit Holding">
                          <span class="material-symbols-rounded" style="font-size: 18px;">edit</span>
                        </button>
                        <button class="btn-icon btn-delete-investment" data-id="${item.id}" title="Delete Holding">
                          <span class="material-symbols-rounded" style="font-size: 18px; color: var(--md-sys-color-error);">delete</span>
                        </button>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
              <tfoot>
                <tr style="background: var(--md-sys-color-surface-container); font-weight: 700;">
                  <td colspan="4">Total Portfolio Auto-Sum</td>
                  <td style="text-align: right; color: var(--color-inr-green); font-size: 15px;">
                    ${formatINR(allInvestments.reduce((sum, i) => sum + Number(i.amount || 0), 0))}
                  </td>
                  <td style="text-align: right; color: var(--color-inr-blue); font-size: 16px;">
                    ${formatINR(totalPortfolioEst)}
                  </td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          </div>
        `}
      </div>
    `;

    document.getElementById('btn-add-investment-modal')?.addEventListener('click', () => this.openInvestmentModal());
    this.contentContainer.querySelectorAll('.btn-delete-investment').forEach(btn => {
      btn.addEventListener('click', () => {
        if (confirm('Delete this investment record?')) {
          this.store.deleteInvestment(btn.dataset.id);
          this.showToast('Investment deleted');
          this.render();
        }
      });
    });
    this.contentContainer.querySelectorAll('.btn-edit-investment').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = this.store.getState().investments.find(i => i.id === btn.dataset.id);
        if (item) this.openInvestmentModal(item);
      });
    });
  }

  // --- 4. INSURANCE VIEW ---
  renderInsurance() {
    const state = this.store.getState();
    const policies = state.insurance || [];
    const categories = state.categories.insurance;

    const totalSumInsured = policies.reduce((sum, item) => sum + Number(item.sumInsured || 0), 0);
    const totalAnnualPremiums = policies.reduce((sum, item) => sum + Number(item.premiumAmount || 0), 0);

    this.contentContainer.innerHTML = `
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

    document.getElementById('btn-add-insurance-modal')?.addEventListener('click', () => this.openInsuranceModal());
    this.contentContainer.querySelectorAll('.btn-delete-insurance').forEach(btn => {
      btn.addEventListener('click', () => {
        if (confirm('Delete this insurance policy?')) {
          this.store.deleteInsurance(btn.dataset.id);
          this.showToast('Policy removed');
          this.render();
        }
      });
    });
    this.contentContainer.querySelectorAll('.btn-edit-insurance').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = this.store.getState().insurance.find(p => p.id === btn.dataset.id);
        if (item) this.openInsuranceModal(item);
      });
    });
  }

  // --- 5. CARDS & BILLS VIEW ---
  renderCardsBills() {
    const state = this.store.getState();
    const cards = state.creditCards || [];
    const bills = (state.bills || []).filter(b => b.month === this.selectedMonth);

    const totalLimit = cards.reduce((sum, c) => sum + Number(c.creditLimit || 0), 0);
    const totalOutstanding = cards.reduce((sum, c) => sum + Number(c.currentOutstanding || 0), 0);
    const overallUtil = totalLimit > 0 ? ((totalOutstanding / totalLimit) * 100).toFixed(1) : 0;

    const totalBills = bills.reduce((sum, b) => sum + Number(b.amount || 0), 0);
    const paidBills = bills.filter(b => b.isPaid).reduce((sum, b) => sum + Number(b.amount || 0), 0);
    const pendingBills = totalBills - paidBills;

    this.contentContainer.innerHTML = `
      <div class="section-header">
        <div>
          <h1 class="page-title">Credit Cards & Bills Hub</h1>
          <p class="page-subtitle">Manage credit card statement dates, credit limits, 30% safety utilization, and monthly bills for ${formatMonthYear(this.selectedMonth)}</p>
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

      <!-- Utilization Meter -->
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

      <!-- Cards Grid -->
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
                      Available: <strong style="font-size: 14px; color: #fff;">${formatINR(card.availableLimit !== undefined ? card.availableLimit : (card.creditLimit - (card.currentOutstanding || 0)))}</strong>
                      <span style="font-size: 11px; opacity: 0.8;"> / ${formatINR(card.creditLimit, true)} Limit</span>
                    </div>
                  </div>

                  <div class="cc-bottom">
                    <div>
                      <div class="cc-holder-label">Statement Date</div>
                      <div style="font-size: 11px; font-weight: 600;">${card.statementDate ? `${card.statementDate}th of month` : 'Monthly'}</div>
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

      <!-- Monthly Bills Checklist -->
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

    document.getElementById('btn-add-card-modal')?.addEventListener('click', () => this.openCreditCardModal());
    document.getElementById('btn-add-bill-modal')?.addEventListener('click', () => this.openBillModal());
    document.getElementById('btn-add-bill-modal-2')?.addEventListener('click', () => this.openBillModal());

    this.contentContainer.querySelectorAll('.main-bill-check').forEach(chk => {
      chk.addEventListener('change', (e) => {
        this.store.toggleBillPaid(e.target.dataset.id);
        this.showToast('Bill marked as ' + (e.target.checked ? 'PAID' : 'PENDING'));
        this.render();
      });
    });

    this.contentContainer.querySelectorAll('.btn-delete-bill').forEach(btn => {
      btn.addEventListener('click', () => {
        if (confirm('Delete this bill?')) {
          this.store.deleteBill(btn.dataset.id);
          this.showToast('Bill deleted');
          this.render();
        }
      });
    });

    this.contentContainer.querySelectorAll('.btn-delete-card').forEach(btn => {
      btn.addEventListener('click', () => {
        if (confirm('Delete this credit card?')) {
          this.store.deleteCreditCard(btn.dataset.id);
          this.showToast('Card deleted');
          this.render();
        }
      });
    });

  // --- 6. LOANS & EMI HUB ---
  renderLoans() {
    const state = this.store.getState();
    const loans = state.loans || [];
    const members = state.members || [];

    const totalSanctioned = loans.reduce((sum, l) => sum + Number(l.principalAmount || 0), 0);
    const totalOutstanding = loans.reduce((sum, l) => sum + Number(l.currentOutstanding || 0), 0);
    const totalMonthlyEMI = loans.reduce((sum, l) => sum + Number(l.emiAmount || 0), 0);
    const totalRepaid = Math.max(0, totalSanctioned - totalOutstanding);
    const repaidPct = totalSanctioned > 0 ? ((totalRepaid / totalSanctioned) * 100).toFixed(1) : 0;

    this.contentContainer.innerHTML = `
      <div class="section-header">
        <div>
          <h1 class="page-title">Loans & Debt Tracker</h1>
          <p class="page-subtitle">Track Home, Auto, Education, and Personal Loans, set individual outstanding balances, and auto-reduce on EMI payment</p>
        </div>
        <div style="display: flex; gap: 8px;">
          <button class="btn btn-primary" id="btn-add-loan-modal">
            <span class="material-symbols-rounded">add</span> Add Loan Record
          </button>
        </div>
      </div>

      <!-- KPI Summary Cards -->
      <div class="kpi-grid">
        <div class="kpi-card kpi-red">
          <div class="kpi-header">
            <span class="kpi-label">Total Outstanding Debt</span>
            <div class="kpi-icon"><span class="material-symbols-rounded">account_balance</span></div>
          </div>
          <div class="kpi-value">${formatINR(totalOutstanding)}</div>
          <div class="kpi-subtext">${formatINR(totalOutstanding, true)} remaining principal</div>
        </div>

        <div class="kpi-card kpi-amber">
          <div class="kpi-header">
            <span class="kpi-label">Monthly EMI Commitment</span>
            <div class="kpi-icon"><span class="material-symbols-rounded">payments</span></div>
          </div>
          <div class="kpi-value">${formatINR(totalMonthlyEMI)}</div>
          <div class="kpi-subtext">Total monthly EMI outflow</div>
        </div>

        <div class="kpi-card kpi-green">
          <div class="kpi-header">
            <span class="kpi-label">Principal Repaid (${repaidPct}%)</span>
            <div class="kpi-icon"><span class="material-symbols-rounded">check_circle</span></div>
          </div>
          <div class="kpi-value">${formatINR(totalRepaid)}</div>
          <div class="kpi-subtext">of ${formatINR(totalSanctioned, true)} total borrowed</div>
        </div>
      </div>

      <!-- Loan Repayment Progress Meter -->
      <div class="card-panel" style="padding: 18px 24px; margin-bottom: 24px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; flex-wrap: wrap; gap: 8px;">
          <div>
            <span style="font-size: 13px; font-weight: 600; color: var(--md-sys-color-on-surface-variant); text-transform: uppercase;">
              Total Debt Payoff Progress
            </span>
            <div style="font-size: 20px; font-weight: 700; color: var(--md-sys-color-on-surface);">
              ${formatINR(totalRepaid)} Repaid / ${formatINR(totalSanctioned, true)} Total Sanctioned
            </div>
          </div>
          <span class="chip chip-success" style="font-size: 13px; padding: 6px 14px;">
            ${repaidPct}% Cleared
          </span>
        </div>
        <div class="progress-track" style="height: 12px;">
          <div class="progress-fill safe" style="width: ${Math.min(100, repaidPct)}%;"></div>
        </div>
      </div>

      <!-- Loans Cards Grid -->
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(350px, 1fr)); gap: 20px;">
        ${loans.length === 0 ? `
          <div class="card-panel" style="grid-column: 1 / -1;">
            <div class="empty-state">
              <span class="material-symbols-rounded">account_balance</span>
              <div class="empty-title">No loans or debts recorded</div>
              <p>Add your Home loan, Car loan, Education loan, or Personal debt to track outstanding principal.</p>
            </div>
          </div>
        ` : loans.map(loan => {
          const principal = Number(loan.principalAmount || 0);
          const outstanding = Number(loan.currentOutstanding !== undefined ? loan.currentOutstanding : principal);
          const repaid = Math.max(0, principal - outstanding);
          const pct = principal > 0 ? ((repaid / principal) * 100).toFixed(1) : 0;
          const mem = members.find(m => m.id === loan.memberId);

          return `
            <div class="card-panel" style="display: flex; flex-direction: column; justify-content: space-between; margin-bottom: 0;">
              <div>
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px;">
                  <span class="chip" style="background-color: rgba(217, 48, 37, 0.1); color: var(--color-inr-red); font-weight: 600;">
                    <span class="material-symbols-rounded" style="font-size: 14px;">account_balance</span>
                    ${loan.loanType || 'Loan'}
                  </span>
                  ${mem ? `<span class="chip chip-neutral" style="font-size: 11px;">👤 ${mem.name}</span>` : ''}
                </div>

                <h3 style="font-size: 18px; font-weight: 700; color: var(--md-sys-color-on-surface); margin-bottom: 2px;">
                  ${loan.name}
                </h3>
                <div style="font-size: 13px; color: var(--md-sys-color-on-surface-variant); margin-bottom: 16px;">
                  Lender: <strong>${loan.lender || 'Bank'}</strong> ${loan.interestRate ? `• ${loan.interestRate}% p.a.` : ''}
                </div>

                <div style="background: var(--md-sys-color-surface-container-low); padding: 14px; border-radius: var(--shape-corner-md); margin-bottom: 14px;">
                  <div style="display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 8px;">
                    <span style="color: var(--md-sys-color-on-surface-variant);">Current Outstanding:</span>
                    <strong style="color: var(--color-inr-red); font-size: 16px;">${formatINR(outstanding)}</strong>
                  </div>
                  <div style="display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 8px;">
                    <span style="color: var(--md-sys-color-on-surface-variant);">Sanction Amount:</span>
                    <strong style="color: var(--md-sys-color-on-surface);">${formatINR(principal, true)}</strong>
                  </div>
                  <div style="display: flex; justify-content: space-between; font-size: 13px;">
                    <span style="color: var(--md-sys-color-on-surface-variant);">Monthly EMI:</span>
                    <strong style="color: var(--color-inr-amber);">${formatINR(loan.emiAmount || 0)} ${loan.emiDate ? `(Due ${loan.emiDate}th)` : ''}</strong>
                  </div>

                  <div style="margin-top: 12px;">
                    <div style="display: flex; justify-content: space-between; font-size: 11px; color: var(--md-sys-color-on-surface-variant); margin-bottom: 4px;">
                      <span>${pct}% Repaid</span>
                      <span>${formatINR(repaid)} paid off</span>
                    </div>
                    <div class="progress-track" style="height: 6px;">
                      <div class="progress-fill safe" style="width: ${Math.min(100, pct)}%;"></div>
                    </div>
                  </div>
                </div>

                ${loan.notes ? `<p style="font-size: 12px; color: var(--md-sys-color-on-surface-variant);">${loan.notes}</p>` : ''}
              </div>

              <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 16px; border-top: 1px solid var(--md-sys-color-surface-container); padding-top: 12px;">
                <button class="btn btn-tonal btn-record-emi" data-id="${loan.id}" style="font-size: 12px; padding: 6px 12px;">
                  <span class="material-symbols-rounded" style="font-size: 16px;">payments</span> Pay EMI / Prepay
                </button>
                <div style="display: flex; gap: 6px;">
                  <button class="btn-icon btn-edit-loan" data-id="${loan.id}" title="Edit Loan">
                    <span class="material-symbols-rounded" style="font-size: 18px;">edit</span>
                  </button>
                  <button class="btn-icon btn-delete-loan" data-id="${loan.id}" title="Delete Loan">
                    <span class="material-symbols-rounded" style="font-size: 18px; color: var(--md-sys-color-error);">delete</span>
                  </button>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    document.getElementById('btn-add-loan-modal')?.addEventListener('click', () => this.openLoanModal());

    this.contentContainer.querySelectorAll('.btn-record-emi').forEach(btn => {
      btn.addEventListener('click', () => {
        const loan = this.store.getState().loans.find(l => l.id === btn.dataset.id);
        if (loan) {
          // Open Expense modal prefilled for Loan EMI Payment
          this.openExpenseModal({
            title: `${loan.name} EMI Payment`,
            amount: loan.emiAmount || '',
            categoryId: 'loan_emi_payment',
            cardId: loan.id, // map loan id to cardId/reference
            paymentMode: 'NetBanking',
            notes: `EMI for ${loan.name} (${loan.lender || 'Bank'})`
          });
        }
      });
    });

    this.contentContainer.querySelectorAll('.btn-delete-loan').forEach(btn => {
      btn.addEventListener('click', () => {
        if (confirm('Delete this loan record?')) {
          this.store.deleteLoan(btn.dataset.id);
          this.showToast('Loan record deleted');
          this.render();
        }
      });
    });

    this.contentContainer.querySelectorAll('.btn-edit-loan').forEach(btn => {
      btn.addEventListener('click', () => {
        const loan = this.store.getState().loans.find(l => l.id === btn.dataset.id);
        if (loan) this.openLoanModal(loan);
      });
    });
  }

  // --- 7. SETTINGS & SYNC VIEW ---
  renderSettings() {
    const state = this.store.getState();
    const gdrive = state.gdrive;
    const profile = state.profile;

    this.contentContainer.innerHTML = `
      <div class="section-header">
        <div>
          <h1 class="page-title">Settings & Cloud Synchronization</h1>
          <p class="page-subtitle">Configure Google Drive automated backup into dedicated folder, push & pull data, and defaults</p>
        </div>
      </div>

      <!-- Google Drive Card -->
      <div class="card-panel">
        <div class="card-panel-header">
          <div class="card-panel-title">
            <span class="material-symbols-rounded" style="color: #4285F4;">cloud_sync</span>
            Google Drive Dedicated Folder Sync (Client-Side)
          </div>
          <span class="chip ${this.gdriveService.isAuthorized ? 'chip-success' : 'chip-neutral'}">
            ${this.gdriveService.isAuthorized ? 'Google Connected' : 'Not Connected'}
          </span>
        </div>

        <p style="font-size: 14px; color: var(--md-sys-color-on-surface-variant); margin-bottom: 20px;">
          Seamlessly sync your budget data directly into your personal Google Drive (in dedicated folder <code>${gdrive.folderName || 'BudgetTracker_Sync'}</code>). 
          No backend or third-party database is used. Your financial data stays 100% private in your Google Drive.
        </p>

        <form id="form-gdrive-settings" style="margin-bottom: 24px;">
          <div class="form-group">
            <label class="form-label" for="gdrive-client-id">Google Cloud OAuth Client ID</label>
            <input type="text" id="gdrive-client-id" class="form-input" 
                   placeholder="e.g. 123456789-abcdefgh.apps.googleusercontent.com" 
                   value="${gdrive.clientId || ''}">
            <span style="font-size: 12px; color: var(--md-sys-color-on-surface-variant); margin-top: 4px;">
              💡 <em>How to get free Client ID:</em> Go to <a href="https://console.cloud.google.com/" target="_blank">Google Cloud Console</a> &gt; Create Project &gt; Enable Google Drive API &gt; Create OAuth Web Client ID with your domain (or <code>localhost</code> / file origin).
            </span>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="gdrive-folder-name">Google Drive Folder Name</label>
              <input type="text" id="gdrive-folder-name" class="form-input" value="${gdrive.folderName || 'BudgetTracker_Sync'}">
            </div>
            <div class="form-group">
              <label class="form-label">Last Sync Status</label>
              <div style="padding: 10px 14px; background: var(--md-sys-color-surface-container-low); border-radius: var(--shape-corner-sm); font-size: 13px; font-weight: 500;">
                ${gdrive.lastSyncTime ? `${formatDateIN(gdrive.lastSyncTime)} at ${new Date(gdrive.lastSyncTime).toLocaleTimeString('en-IN')}` : 'Never synced'}
              </div>
            </div>
          </div>

          <button type="submit" class="btn btn-tonal">
            <span class="material-symbols-rounded">save</span> Save Drive Configuration
          </button>
        </form>

        <div style="display: flex; gap: 12px; flex-wrap: wrap; border-top: 1px solid var(--md-sys-color-surface-container); padding-top: 20px;">
          <button class="btn btn-primary" id="btn-sync-push">
            <span class="material-symbols-rounded">cloud_upload</span> Push Local Data to Google Drive
          </button>
          <button class="btn btn-tonal" id="btn-sync-pull">
            <span class="material-symbols-rounded">cloud_download</span> Pull Backup from Google Drive
          </button>
        </div>
      </div>

      <!-- Family Members / Multi-User Manager -->
      <div class="card-panel">
        <div class="card-panel-header">
          <div class="card-panel-title">
            <span class="material-symbols-rounded" style="color: var(--color-inr-purple);">group</span>
            Family Members & Shared Accounts (${state.members ? state.members.length : 1})
          </div>
        </div>

        <p style="font-size: 14px; color: var(--md-sys-color-on-surface-variant); margin-bottom: 16px;">
          Add family members (e.g. Spouse, Parents, Kids) so you can tag who made which expense, who owns which Amazon Pay/Credit card, and filter views per user or see whole-family totals.
        </p>

        <!-- Members List -->
        <div style="display: flex; flex-direction: column; gap: 8px; margin-bottom: 18px;">
          ${(state.members || []).map(m => `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; background: var(--md-sys-color-surface-container-low); border-radius: var(--shape-corner-md);">
              <div style="display: flex; align-items: center; gap: 12px;">
                <div style="width: 34px; height: 34px; border-radius: 50%; background: var(--md-sys-color-secondary-container); color: var(--md-sys-color-on-secondary-container); display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 14px;">
                  ${m.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div style="font-weight: 600; font-size: 14px;">${m.name}</div>
                  <div style="font-size: 12px; color: var(--md-sys-color-on-surface-variant);">${m.email || 'Family Account'} ${m.role ? `• <span class="chip chip-neutral" style="padding: 2px 6px; font-size: 10px;">${m.role}</span>` : ''}</div>
                </div>
              </div>
              <div>
                ${(state.members || []).length > 1 ? `
                  <button class="btn-icon btn-delete-member" data-id="${m.id}" title="Remove Member">
                    <span class="material-symbols-rounded" style="font-size: 18px; color: var(--md-sys-color-error);">delete</span>
                  </button>
                ` : '<span class="chip chip-success" style="font-size: 11px;">Primary</span>'}
              </div>
            </div>
          `).join('')}
        </div>

        <!-- Add Member Form -->
        <form id="form-add-member" style="background: var(--md-sys-color-surface-container); padding: 16px; border-radius: var(--shape-corner-md);">
          <div style="font-size: 13px; font-weight: 700; margin-bottom: 10px;">+ Add New Family Member</div>
          <div class="form-row">
            <div class="form-group" style="margin-bottom: 0;">
              <input type="text" id="new-member-name" class="form-input" placeholder="Member Name (e.g. Spouse / Sibling)" required>
            </div>
            <div class="form-group" style="margin-bottom: 0;">
              <input type="email" id="new-member-email" class="form-input" placeholder="Google Email (for sync / login)">
            </div>
          </div>
          <button type="submit" class="btn btn-tonal" style="margin-top: 12px;">
            <span class="material-symbols-rounded">person_add</span> Add Member
          </button>
        </form>
      </div>

      <!-- Financial Profile Defaults -->
      <div class="card-panel">
        <div class="card-panel-header">
          <div class="card-panel-title">
            <span class="material-symbols-rounded" style="color: var(--color-inr-green);">person</span>
            Profile & Default Monthly Targets
          </div>
        </div>

        <form id="form-profile-settings">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="profile-name">Family / Household Name</label>
              <input type="text" id="profile-name" class="form-input" value="${profile.name || 'Family Primary'}">
            </div>
            <div class="form-group">
              <label class="form-label" for="profile-income">Default Monthly Net Income (₹)</label>
              <input type="number" id="profile-income" class="form-input" value="${profile.monthlyIncome || 0}">
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="profile-budget">Default Monthly Expense Budget Cap (₹)</label>
            <input type="number" id="profile-budget" class="form-input" value="${profile.monthlyBudgetLimit || 0}">
          </div>

          <button type="submit" class="btn btn-primary">
            <span class="material-symbols-rounded">check</span> Update Profile Targets
          </button>
        </form>
      </div>

      <!-- Offline JSON Backup & Recovery -->
      <div class="card-panel">
        <div class="card-panel-header">
          <div class="card-panel-title">
            <span class="material-symbols-rounded" style="color: var(--color-inr-amber);">file_download</span>
            Offline Data Export & Restore (Instant File Backup)
          </div>
        </div>

        <p style="font-size: 14px; color: var(--md-sys-color-on-surface-variant); margin-bottom: 16px;">
          You can instantly download an offline JSON backup file or restore from a previously downloaded JSON file anytime.
        </p>

        <div style="display: flex; gap: 12px; flex-wrap: wrap;">
          <button class="btn btn-tonal" id="btn-export-json">
            <span class="material-symbols-rounded">download</span> Download JSON Backup
          </button>
          
          <label class="btn btn-outlined" style="cursor: pointer;">
            <span class="material-symbols-rounded">upload</span> Restore from JSON File
            <input type="file" id="input-import-json" accept=".json" style="display: none;">
          </label>

          <button class="btn btn-outlined" id="btn-reset-data" style="color: var(--md-sys-color-error); border-color: var(--md-sys-color-error);">
            <span class="material-symbols-rounded">restart_alt</span> Reset to Sample Data
          </button>
        </div>
      </div>
    `;

    document.getElementById('form-gdrive-settings')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const clientId = document.getElementById('gdrive-client-id').value.trim();
      const folderName = document.getElementById('gdrive-folder-name').value.trim() || 'BudgetTracker_Sync';
      this.store.updateGDriveConfig({ clientId, folderName });
      if (clientId) this.gdriveService.initGIS(clientId);
      this.showToast('Google Drive settings saved');
    });

    document.getElementById('btn-sync-push')?.addEventListener('click', async () => {
      try {
        await this.gdriveService.pushToDrive();
        this.showToast('Data pushed to Google Drive folder successfully!');
        this.render();
      } catch (err) {
        this.showToast(err.message, true);
      }
    });

    document.getElementById('btn-sync-pull')?.addEventListener('click', async () => {
      if (confirm('Pulling from Google Drive will replace local data with the cloud backup. Proceed?')) {
        try {
          await this.gdriveService.pullFromDrive();
          this.showToast('Cloud backup restored successfully!');
          this.render();
        } catch (err) {
          this.showToast(err.message, true);
        }
      }
    });

    // Add Member Form
    document.getElementById('form-add-member')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('new-member-name').value.trim();
      const email = document.getElementById('new-member-email').value.trim();
      if (name) {
        this.store.addMember({ id: 'mem_' + uid(), name, email, role: 'Family Member' });
        this.showToast(`Family member "${name}" added`);
        this.updateMemberPickerOptions();
        this.render();
      }
    });

    // Delete Member
    this.contentContainer.querySelectorAll('.btn-delete-member').forEach(btn => {
      btn.addEventListener('click', () => {
        if (confirm('Remove this family member?')) {
          const ok = this.store.deleteMember(btn.dataset.id);
          if (ok) {
            this.showToast('Member removed');
            this.updateMemberPickerOptions();
            this.render();
          } else {
            this.showToast('Cannot remove primary admin member', true);
          }
        }
      });
    });

    document.getElementById('form-profile-settings')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('profile-name').value.trim();
      const monthlyIncome = Number(document.getElementById('profile-income').value);
      const monthlyBudgetLimit = Number(document.getElementById('profile-budget').value);
      this.store.updateProfile({ name, monthlyIncome, monthlyBudgetLimit });
      this.showToast('Profile updated');
    });

    document.getElementById('btn-export-json')?.addEventListener('click', () => {
      const dataStr = this.store.exportDataJSON();
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Indian_Budget_Tracker_Backup_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      this.showToast('Backup JSON downloaded');
    });

    document.getElementById('input-import-json')?.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target.result);
          this.store.importData(parsed);
          this.showToast('Backup restored successfully!');
          this.updateMemberPickerOptions();
          this.render();
        } catch (err) {
          this.showToast('Invalid JSON file', true);
        }
      };
      reader.readAsText(file);
    });

    document.getElementById('btn-reset-data')?.addEventListener('click', () => {
      if (confirm('Reset to default sample data?')) {
        this.store.resetToDefault();
        this.showToast('Reset to demo data');
        this.updateMemberPickerOptions();
        this.render();
      }
    });
  }

  // --- MODAL CONTROLLERS ---
  setupModals() {
    document.querySelectorAll('.modal-backdrop').forEach(mb => {
      mb.addEventListener('click', (e) => {
        if (e.target === mb) mb.classList.remove('show');
      });
      mb.querySelectorAll('.btn-close-modal').forEach(btn => {
        btn.addEventListener('click', () => mb.classList.remove('show'));
      });
    });

    // Expense Form
    document.getElementById('form-expense-modal')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('modal-exp-id').value;
      const title = document.getElementById('modal-exp-title').value.trim();
      const amount = Number(document.getElementById('modal-exp-amount').value);
      const categoryId = document.getElementById('modal-exp-category').value;
      const monthInput = document.getElementById('modal-exp-month').value;
      const date = document.getElementById('modal-exp-date').value || new Date().toISOString().slice(0, 10);
      const month = monthInput || date.slice(0, 7) || this.selectedMonth;
      const paymentMode = document.getElementById('modal-exp-mode').value;
      const cardSelectValue = document.getElementById('modal-exp-card')?.value || null;
      const memberId = document.getElementById('modal-exp-member').value;
      const notes = document.getElementById('modal-exp-notes').value.trim();

      // Only assign cardId if payment mode or category actually uses credit card / loan reference
      const usesCardDropdown = (categoryId === 'cc_bill_payment' || categoryId === 'loan_emi_payment' || paymentMode === 'Credit Card' || paymentMode === 'Amazon Pay Wallet');
      const cardId = usesCardDropdown ? cardSelectValue : null;

      // 1. If category is credit card bill payment and a card is mapped, auto-update the credit card's available limit / dues
      if (categoryId === 'cc_bill_payment' && cardId) {
        const card = this.store.getState().creditCards.find(c => c.id === cardId);
        if (card) {
          const newAvail = Math.min(Number(card.creditLimit || 0), Number(card.availableLimit || 0) + amount);
          const newOutstanding = Math.max(0, Number(card.creditLimit || 0) - newAvail);
          this.store.updateCreditCard(cardId, {
            availableLimit: newAvail,
            currentOutstanding: newOutstanding
          });
        }
      }

      // 2. If category is loan EMI payment and a loan is mapped, auto-reduce that loan's outstanding balance
      if (categoryId === 'loan_emi_payment' && cardId) {
        const loan = (this.store.getState().loans || []).find(l => l.id === cardId);
        if (loan) {
          const currentOut = Number(loan.currentOutstanding !== undefined ? loan.currentOutstanding : (loan.principalAmount || 0));
          const newOutstanding = Math.max(0, currentOut - amount);
          this.store.updateLoan(cardId, {
            currentOutstanding: newOutstanding
          });
        }
      }

      if (id) {
        this.store.updateExpense(id, { title, amount, categoryId, date, paymentMode, cardId, memberId, notes, month });
        this.showToast('Expense updated');
      } else {
        this.store.addExpense({ id: uid(), month, date, title, categoryId, amount, paymentMode, cardId, memberId, notes });
        this.showToast('Expense added');
      }
      document.getElementById('modal-expense').classList.remove('show');
      this.refreshCurrentView();
    });

    // Category change in expense modal (auto-show card/loan selector if CC or Loan Payment is selected)
    const expCatSelect = document.getElementById('modal-exp-category');
    expCatSelect?.addEventListener('change', () => {
      if (expCatSelect.value === 'cc_bill_payment') {
        this.toggleExpenseCardDropdown('Credit Card Bill Payment');
      } else if (expCatSelect.value === 'loan_emi_payment') {
        this.toggleExpenseCardDropdown('Loans & EMI Payment');
      } else {
        const currentMode = document.getElementById('modal-exp-mode').value;
        this.toggleExpenseCardDropdown(currentMode);
      }
    });

    // Payment mode change in expense modal
    const expModeSelect = document.getElementById('modal-exp-mode');
    expModeSelect?.addEventListener('change', () => {
      const currentCat = document.getElementById('modal-exp-category').value;
      if (currentCat === 'cc_bill_payment') {
        this.toggleExpenseCardDropdown('Credit Card Bill Payment');
      } else if (currentCat === 'loan_emi_payment') {
        this.toggleExpenseCardDropdown('Loans & EMI Payment');
      } else {
        this.toggleExpenseCardDropdown(expModeSelect.value);
      }
    });

    // Investment Form
    document.getElementById('form-investment-modal')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('modal-inv-id').value;
      const name = document.getElementById('modal-inv-name').value.trim();
      const type = document.getElementById('modal-inv-type').value;
      const amount = Number(document.getElementById('modal-inv-amount').value) || 0;
      const portfolioValue = Number(document.getElementById('modal-inv-portfolio').value) || null;
      const platform = document.getElementById('modal-inv-platform').value.trim();
      const monthInput = document.getElementById('modal-inv-month').value;
      const date = document.getElementById('modal-inv-date').value || new Date().toISOString().slice(0, 10);
      const month = monthInput || date.slice(0, 7) || this.selectedMonth;

      if (id) {
        this.store.updateInvestment(id, { name, type, amount, portfolioValue, platform, date, month });
        this.showToast('Investment updated');
      } else {
        this.store.addInvestment({ id: uid(), month, date, name, type, amount, portfolioValue, platform });
        this.showToast('Investment added');
      }
      document.getElementById('modal-investment').classList.remove('show');
      this.refreshCurrentView();
    });

    // Insurance Form
    document.getElementById('form-insurance-modal')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('modal-ins-id').value;
      const policyName = document.getElementById('modal-ins-name').value.trim();
      const type = document.getElementById('modal-ins-type').value;
      const provider = document.getElementById('modal-ins-provider').value.trim();
      const sumInsured = Number(document.getElementById('modal-ins-sum').value);
      const premiumAmount = Number(document.getElementById('modal-ins-premium').value);
      const renewalDate = document.getElementById('modal-ins-renewal').value;
      const policyNumber = document.getElementById('modal-ins-number').value.trim();
      const notes = document.getElementById('modal-ins-notes').value.trim();

      if (id) {
        this.store.updateInsurance(id, { policyName, type, provider, sumInsured, premiumAmount, renewalDate, policyNumber, notes });
        this.showToast('Policy updated');
      } else {
        this.store.addInsurance({ id: uid(), policyName, type, provider, sumInsured, premiumAmount, frequency: 'Annual', renewalDate, policyNumber, notes });
        this.showToast('Policy added');
      }
      document.getElementById('modal-insurance').classList.remove('show');
      this.refreshCurrentView();
    });

    // Card Form
    document.getElementById('form-card-modal')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('modal-card-id').value;
      const bank = document.getElementById('modal-card-bank').value.trim();
      const cardName = document.getElementById('modal-card-name').value.trim();
      const last4 = document.getElementById('modal-card-last4').value.trim();
      const creditLimit = Number(document.getElementById('modal-card-limit').value);
      const availableLimit = Number(document.getElementById('modal-card-available').value);
      const currentOutstanding = Math.max(0, creditLimit - availableLimit);
      const statementDate = document.getElementById('modal-card-statement-date').value.trim();
      const cardColor = document.getElementById('modal-card-color').value;
      const memberId = document.getElementById('modal-card-member').value;

      if (id) {
        this.store.updateCreditCard(id, { bank, cardName, last4, creditLimit, availableLimit, currentOutstanding, statementDate, cardColor, memberId });
        this.showToast('Card updated');
      } else {
        this.store.addCreditCard({ id: uid(), bank, cardName, last4, creditLimit, availableLimit, currentOutstanding, statementDate, autoDebit: false, cardColor, memberId });
        this.showToast('Card / Wallet added');
      }
      document.getElementById('modal-card').classList.remove('show');
      this.refreshCurrentView();
    });

    // Loan Form
    document.getElementById('form-loan-modal')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('modal-loan-id').value;
      const name = document.getElementById('modal-loan-name').value.trim();
      const loanType = document.getElementById('modal-loan-type').value;
      const lender = document.getElementById('modal-loan-lender').value.trim();
      const principalAmount = Number(document.getElementById('modal-loan-principal').value);
      const currentOutstanding = Number(document.getElementById('modal-loan-outstanding').value);
      const emiAmount = Number(document.getElementById('modal-loan-emi').value);
      const interestRate = Number(document.getElementById('modal-loan-interest').value) || 0;
      const emiDate = document.getElementById('modal-loan-emidate').value.trim();
      const memberId = document.getElementById('modal-loan-member').value;
      const notes = document.getElementById('modal-loan-notes').value.trim();

      if (id) {
        this.store.updateLoan(id, { name, loanType, lender, principalAmount, currentOutstanding, emiAmount, interestRate, emiDate, memberId, notes });
        this.showToast('Loan record updated');
      } else {
        this.store.addLoan({ id: uid(), name, loanType, lender, principalAmount, currentOutstanding, emiAmount, interestRate, emiDate, memberId, notes });
        this.showToast('Loan record added');
      }
      document.getElementById('modal-loan').classList.remove('show');
      this.refreshCurrentView();
    });

    // Bill Form
    document.getElementById('form-bill-modal')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('modal-bill-id').value;
      const title = document.getElementById('modal-bill-title').value.trim();
      const category = document.getElementById('modal-bill-category').value.trim();
      const amount = Number(document.getElementById('modal-bill-amount').value);
      const dueDate = document.getElementById('modal-bill-duedate').value;
      const autoPay = document.getElementById('modal-bill-autopay').checked;
      const month = this.selectedMonth;

      if (id) {
        this.store.updateBill(id, { title, category, amount, dueDate, autoPay, month });
        this.showToast('Bill updated');
      } else {
        this.store.addBill({ id: uid(), month, title, category, amount, dueDate, autoPay, isPaid: false });
        this.showToast('Bill added');
      }
      document.getElementById('modal-bill').classList.remove('show');
      this.refreshCurrentView();
    });

    // Targets Form
    document.getElementById('form-budget-limit-modal')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const monthKey = document.getElementById('modal-target-month-key').value;
      const budgetLimit = document.getElementById('modal-target-budget-limit').value;
      const income = document.getElementById('modal-target-income').value;
      this.store.setMonthBudget(monthKey, budgetLimit, income);
      this.showToast('Monthly targets updated');
      document.getElementById('modal-budget-limit').classList.remove('show');
      this.refreshCurrentView();
    });
  }

  toggleExpenseCardDropdown(paymentMode, selectedCardId = null) {
    const cardGroup = document.getElementById('form-group-exp-card');
    const cardLabel = document.getElementById('modal-exp-card-label');
    const cardSelect = document.getElementById('modal-exp-card');
    if (!cardGroup || !cardSelect) return;

    if (paymentMode === 'Loans & EMI Payment' || paymentMode === 'loan_emi_payment') {
      const loans = this.store.getState().loans || [];
      if (cardLabel) cardLabel.textContent = 'Select Linked Loan to Auto-Reduce Outstanding';
      if (loans.length === 0) {
        cardSelect.innerHTML = `<option value="">No loans found (Add in Loans tab)</option>`;
      } else {
        cardSelect.innerHTML = loans.map(l => {
          const out = l.currentOutstanding !== undefined ? l.currentOutstanding : (l.principalAmount || 0);
          return `<option value="${l.id}" ${selectedCardId === l.id ? 'selected' : ''}>🏦 ${l.name} (${l.lender || 'Loan'}) • Outstanding: ${formatINR(out)}</option>`;
        }).join('');
      }
      cardGroup.style.display = 'block';
    } else if (paymentMode === 'Credit Card' || paymentMode === 'Amazon Pay Wallet' || paymentMode === 'Credit Card Bill Payment') {
      const cards = this.store.getState().creditCards || [];
      if (cardLabel) {
        cardLabel.textContent = paymentMode === 'Credit Card Bill Payment' 
          ? 'Select Credit Card Being Paid / Settled' 
          : 'Select Saved Credit Card / Wallet';
      }

      if (cards.length === 0) {
        cardSelect.innerHTML = `<option value="">No saved cards/wallets found (Add in Cards tab)</option>`;
      } else {
        cardSelect.innerHTML = cards.map(c => {
          const isAmazon = (c.bank || '').toLowerCase().includes('amazon') || (c.cardName || '').toLowerCase().includes('amazon') || c.cardColor === 'gradient-amazon';
          const badge = isAmazon ? '💳 Amazon Pay' : '💳 Credit Card';
          const avail = c.availableLimit !== undefined ? c.availableLimit : (c.creditLimit - (c.currentOutstanding || 0));
          return `<option value="${c.id}" ${selectedCardId === c.id ? 'selected' : ''}>${badge}: ${c.bank} - ${c.cardName} (${c.last4 ? `••${c.last4}` : 'Saved'}) • Avail: ${formatINR(avail)}</option>`;
        }).join('');
      }
      cardGroup.style.display = 'block';
    } else {
      cardGroup.style.display = 'none';
      cardSelect.value = '';
    }
  }

  openExpenseModal(item = null) {
    const modal = document.getElementById('modal-expense');
    const categories = this.store.getState().categories.expenses;
    const catSelect = document.getElementById('modal-exp-category');
    catSelect.innerHTML = categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('');

    const members = this.store.getState().members || [{ id: 'mem_1', name: 'Primary' }];
    const memberSelect = document.getElementById('modal-exp-member');
    if (memberSelect) {
      memberSelect.innerHTML = members.map(m => `<option value="${m.id}">${m.name}</option>`).join('');
    }

    if (item) {
      document.getElementById('modal-exp-modal-title').textContent = 'Edit Expense';
      document.getElementById('modal-exp-id').value = item.id || '';
      document.getElementById('modal-exp-title').value = item.title;
      document.getElementById('modal-exp-amount').value = item.amount;
      document.getElementById('modal-exp-category').value = item.categoryId;
      document.getElementById('modal-exp-month').value = item.month || item.date?.slice(0, 7) || this.selectedMonth;
      document.getElementById('modal-exp-date').value = item.date || new Date().toISOString().slice(0, 10);
      const mode = item.paymentMode || 'UPI';
      document.getElementById('modal-exp-mode').value = mode;
      
      if (item.categoryId === 'cc_bill_payment') {
        this.toggleExpenseCardDropdown('Credit Card Bill Payment', item.cardId);
      } else if (item.categoryId === 'loan_emi_payment') {
        this.toggleExpenseCardDropdown('Loans & EMI Payment', item.cardId);
      } else {
        this.toggleExpenseCardDropdown(mode, item.cardId);
      }

      if (memberSelect && item.memberId) memberSelect.value = item.memberId;
      document.getElementById('modal-exp-notes').value = item.notes || '';
    } else {
      document.getElementById('modal-exp-modal-title').textContent = 'Add House / Living Expense';
      document.getElementById('modal-exp-id').value = '';
      document.getElementById('modal-exp-title').value = '';
      document.getElementById('modal-exp-amount').value = '';
      document.getElementById('modal-exp-category').value = 'rent';
      document.getElementById('modal-exp-month').value = this.selectedMonth;
      document.getElementById('modal-exp-date').value = new Date().toISOString().slice(0, 10);
      document.getElementById('modal-exp-mode').value = 'UPI';
      this.toggleExpenseCardDropdown('UPI');
      document.getElementById('modal-exp-notes').value = '';
    }
    modal.classList.add('show');
  }

  openLoanModal(item = null) {
    const modal = document.getElementById('modal-loan');
    const members = this.store.getState().members || [{ id: 'mem_1', name: 'Primary' }];
    const memberSelect = document.getElementById('modal-loan-member');
    if (memberSelect) {
      memberSelect.innerHTML = members.map(m => `<option value="${m.id}">${m.name}</option>`).join('');
    }

    if (item) {
      document.getElementById('modal-loan-modal-title').textContent = 'Edit Loan Record';
      document.getElementById('modal-loan-id').value = item.id;
      document.getElementById('modal-loan-name').value = item.name;
      document.getElementById('modal-loan-type').value = item.loanType || 'Home Loan';
      document.getElementById('modal-loan-lender').value = item.lender || '';
      document.getElementById('modal-loan-principal').value = item.principalAmount || '';
      document.getElementById('modal-loan-outstanding').value = item.currentOutstanding !== undefined ? item.currentOutstanding : (item.principalAmount || '');
      document.getElementById('modal-loan-emi').value = item.emiAmount || '';
      document.getElementById('modal-loan-interest').value = item.interestRate || '';
      document.getElementById('modal-loan-emidate').value = item.emiDate || '';
      if (memberSelect && item.memberId) memberSelect.value = item.memberId;
      document.getElementById('modal-loan-notes').value = item.notes || '';
    } else {
      document.getElementById('modal-loan-modal-title').textContent = 'Add Loan / Debt Record';
      document.getElementById('modal-loan-id').value = '';
      document.getElementById('modal-loan-name').value = '';
      document.getElementById('modal-loan-type').value = 'Home Loan';
      document.getElementById('modal-loan-lender').value = 'HDFC Bank / SBI';
      document.getElementById('modal-loan-principal').value = '';
      document.getElementById('modal-loan-outstanding').value = '';
      document.getElementById('modal-loan-emi').value = '';
      document.getElementById('modal-loan-interest').value = '8.5';
      document.getElementById('modal-loan-emidate').value = '5';
      document.getElementById('modal-loan-notes').value = '';
    }
    modal.classList.add('show');
  }

  openInvestmentModal(item = null) {
    const modal = document.getElementById('modal-investment');
    const categories = this.store.getState().categories.investments;
    const catSelect = document.getElementById('modal-inv-type');
    catSelect.innerHTML = categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('');

    if (item) {
      document.getElementById('modal-inv-modal-title').textContent = 'Edit Investment Record';
      document.getElementById('modal-inv-id').value = item.id;
      document.getElementById('modal-inv-name').value = item.name;
      document.getElementById('modal-inv-type').value = item.type;
      document.getElementById('modal-inv-amount').value = item.amount || '';
      document.getElementById('modal-inv-portfolio').value = item.portfolioValue || '';
      document.getElementById('modal-inv-platform').value = item.platform || '';
      document.getElementById('modal-inv-month').value = item.month || item.date?.slice(0, 7) || this.selectedMonth;
      document.getElementById('modal-inv-date').value = item.date;
    } else {
      document.getElementById('modal-inv-modal-title').textContent = 'Add SIP / Investment Record';
      document.getElementById('modal-inv-id').value = '';
      document.getElementById('modal-inv-name').value = '';
      document.getElementById('modal-inv-amount').value = '';
      document.getElementById('modal-inv-portfolio').value = '';
      document.getElementById('modal-inv-platform').value = 'Zerodha / Groww';
      document.getElementById('modal-inv-month').value = this.selectedMonth;
      document.getElementById('modal-inv-date').value = new Date().toISOString().slice(0, 10);
    }
    modal.classList.add('show');
  }

  openInsuranceModal(item = null) {
    const modal = document.getElementById('modal-insurance');
    const categories = this.store.getState().categories.insurance;
    const catSelect = document.getElementById('modal-ins-type');
    catSelect.innerHTML = categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('');

    if (item) {
      document.getElementById('modal-ins-modal-title').textContent = 'Edit Insurance Policy';
      document.getElementById('modal-ins-id').value = item.id;
      document.getElementById('modal-ins-name').value = item.policyName;
      document.getElementById('modal-ins-type').value = item.type;
      document.getElementById('modal-ins-provider').value = item.provider || '';
      document.getElementById('modal-ins-sum').value = item.sumInsured || '';
      document.getElementById('modal-ins-premium').value = item.premiumAmount || '';
      document.getElementById('modal-ins-renewal').value = item.renewalDate || '';
      document.getElementById('modal-ins-number').value = item.policyNumber || '';
      document.getElementById('modal-ins-notes').value = item.notes || '';
    } else {
      document.getElementById('modal-ins-modal-title').textContent = 'Add Insurance Policy';
      document.getElementById('modal-ins-id').value = '';
      document.getElementById('modal-ins-name').value = '';
      document.getElementById('modal-ins-provider').value = 'HDFC ERGO / Max Life';
      document.getElementById('modal-ins-sum').value = '';
      document.getElementById('modal-ins-premium').value = '';
      document.getElementById('modal-ins-renewal').value = '';
      document.getElementById('modal-ins-number').value = '';
      document.getElementById('modal-ins-notes').value = '';
    }
    modal.classList.add('show');
  }

  openCreditCardModal(item = null) {
    const modal = document.getElementById('modal-card');
    const members = this.store.getState().members || [{ id: 'mem_1', name: 'Primary' }];
    const memberSelect = document.getElementById('modal-card-member');
    if (memberSelect) {
      memberSelect.innerHTML = members.map(m => `<option value="${m.id}">${m.name}</option>`).join('');
    }

    if (item) {
      document.getElementById('modal-card-modal-title').textContent = 'Edit Card / Wallet';
      document.getElementById('modal-card-id').value = item.id;
      document.getElementById('modal-card-bank').value = item.bank;
      document.getElementById('modal-card-name').value = item.cardName;
      document.getElementById('modal-card-last4').value = item.last4 || '';
      document.getElementById('modal-card-limit').value = item.creditLimit;
      const avail = item.availableLimit !== undefined ? item.availableLimit : (item.creditLimit - (item.currentOutstanding || 0));
      document.getElementById('modal-card-available').value = avail;
      document.getElementById('modal-card-statement-date').value = item.statementDate || '';
      document.getElementById('modal-card-color').value = item.cardColor || 'gradient-amazon';
      if (memberSelect && item.memberId) memberSelect.value = item.memberId;
    } else {
      document.getElementById('modal-card-modal-title').textContent = 'Add Credit Card / Amazon Pay Wallet';
      document.getElementById('modal-card-id').value = '';
      document.getElementById('modal-card-bank').value = 'Amazon Pay';
      document.getElementById('modal-card-name').value = 'Amazon Pay Balance / ICICI';
      document.getElementById('modal-card-last4').value = '';
      document.getElementById('modal-card-limit').value = '500000';
      document.getElementById('modal-card-available').value = '500000';
      document.getElementById('modal-card-statement-date').value = '20';
      document.getElementById('modal-card-color').value = 'gradient-amazon';
    }
    modal.classList.add('show');
  }

  openBillModal(item = null) {
    const modal = document.getElementById('modal-bill');
    if (item) {
      document.getElementById('modal-bill-modal-title').textContent = 'Edit Monthly Bill';
      document.getElementById('modal-bill-id').value = item.id;
      document.getElementById('modal-bill-title').value = item.title;
      document.getElementById('modal-bill-category').value = item.category || 'Broadband';
      document.getElementById('modal-bill-amount').value = item.amount;
      document.getElementById('modal-bill-duedate').value = item.dueDate || '';
      document.getElementById('modal-bill-autopay').checked = !!item.autoPay;
    } else {
      document.getElementById('modal-bill-modal-title').textContent = 'Add Monthly Recurring Bill';
      document.getElementById('modal-bill-id').value = '';
      document.getElementById('modal-bill-title').value = '';
      document.getElementById('modal-bill-category').value = 'Electricity / WiFi / OTT';
      document.getElementById('modal-bill-amount').value = '';
      document.getElementById('modal-bill-duedate').value = '';
      document.getElementById('modal-bill-autopay').checked = false;
    }
    modal.classList.add('show');
  }

  openBudgetLimitModal() {
    const state = this.store.getState();
    const monthBudget = state.monthlyBudgets?.[this.selectedMonth] || {};
    document.getElementById('modal-target-month-key').value = this.selectedMonth;
    document.getElementById('modal-target-income').value = monthBudget.income || state.profile.monthlyIncome || 0;
    document.getElementById('modal-target-budget-limit').value = monthBudget.budgetLimit || state.profile.monthlyBudgetLimit || 0;
    document.getElementById('modal-budget-limit').classList.add('show');
  }
}

// Ensure execution happens after DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => { window.app = new BudgetApp(); });
} else {
  window.app = new BudgetApp();
}
