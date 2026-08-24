// Settings Component: Google Drive GIS OAuth Setup, Push/Pull Sync, Profile, JSON Backup & Restore
import { formatINR, formatDateIN } from '../formatters.js';

export class SettingsComponent {
  constructor(store, gdriveService, container) {
    this.store = store;
    this.gdriveService = gdriveService;
    this.container = container;
  }

  render() {
    const state = this.store.getState();
    const gdrive = state.gdrive;
    const profile = state.profile;

    this.container.innerHTML = `
      <div class="section-header">
        <div>
          <h1 class="page-title">Settings & Cloud Synchronization</h1>
          <p class="page-subtitle">Configure Google Drive automated backup, push & pull data, import/export, and defaults</p>
        </div>
      </div>

      <!-- Google Drive Cloud Sync Card -->
      <div class="card-panel">
        <div class="card-panel-header">
          <div class="card-panel-title">
            <span class="material-symbols-rounded" style="color: #4285F4;">cloud_sync</span>
            Google Drive Backup & Sync (Client-Side)
          </div>
          <span class="chip ${this.gdriveService.isAuthorized ? 'chip-success' : 'chip-neutral'}">
            ${this.gdriveService.isAuthorized ? 'Google Connected' : 'Not Connected'}
          </span>
        </div>

        <p style="font-size: 14px; color: var(--md-sys-color-on-surface-variant); margin-bottom: 20px;">
          Seamlessly sync your budget data directly into your personal Google Drive (in folder <code>${gdrive.folderName || 'BudgetTracker_Sync'}</code>). 
          No backend or third-party database is used. Your financial data stays 100% private to your Google account.
        </p>

        <form id="form-gdrive-settings" style="margin-bottom: 24px;">
          <div class="form-group">
            <label class="form-label" for="gdrive-client-id">Google Cloud OAuth Client ID</label>
            <input type="text" id="gdrive-client-id" class="form-input" 
                   placeholder="e.g. 123456789-abcdefgh.apps.googleusercontent.com" 
                   value="${gdrive.clientId || ''}">
            <span style="font-size: 12px; color: var(--md-sys-color-on-surface-variant);">
              Need a client ID? Create a free OAuth 2.0 Web Client ID in Google Cloud Console with your hosting domain (or <code>localhost</code>).
            </span>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="gdrive-folder-name">Drive Backup Folder Name</label>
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
            <span class="material-symbols-rounded">cloud_upload</span> Push Local Data to Drive
          </button>
          <button class="btn btn-tonal" id="btn-sync-pull">
            <span class="material-symbols-rounded">cloud_download</span> Pull Backup from Drive
          </button>
        </div>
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
              <label class="form-label" for="profile-name">Your Name / Household Name</label>
              <input type="text" id="profile-name" class="form-input" value="${profile.name || 'User'}">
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
            Offline Data Export & Restore (Zero Cloud)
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

    this.attachEvents();
  }

  attachEvents() {
    // Google Drive form
    document.getElementById('form-gdrive-settings')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const clientId = document.getElementById('gdrive-client-id').value.trim();
      const folderName = document.getElementById('gdrive-folder-name').value.trim();

      this.store.updateGDriveConfig({ clientId, folderName });
      if (clientId) {
        this.gdriveService.initGIS(clientId);
      }
      window.app.showToast('Google Drive settings saved');
    });

    // Push to drive
    document.getElementById('btn-sync-push')?.addEventListener('click', async () => {
      try {
        await this.gdriveService.pushToDrive();
        window.app.showToast('Data pushed to Google Drive successfully!');
        this.render();
      } catch (err) {
        window.app.showToast(`Push failed: ${err.message}`, true);
      }
    });

    // Pull from drive
    document.getElementById('btn-sync-pull')?.addEventListener('click', async () => {
      if (confirm('Pulling from Google Drive will replace current local data with the cloud backup. Proceed?')) {
        try {
          await this.gdriveService.pullFromDrive();
          window.app.showToast('Cloud backup restored successfully!');
          window.app.refreshCurrentView();
        } catch (err) {
          window.app.showToast(`Pull failed: ${err.message}`, true);
        }
      }
    });

    // Profile Settings Form
    document.getElementById('form-profile-settings')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('profile-name').value.trim();
      const monthlyIncome = Number(document.getElementById('profile-income').value);
      const monthlyBudgetLimit = Number(document.getElementById('profile-budget').value);

      this.store.updateProfile({ name, monthlyIncome, monthlyBudgetLimit });
      window.app.showToast('Profile targets updated');
    });

    // Export JSON
    document.getElementById('btn-export-json')?.addEventListener('click', () => {
      const dataStr = this.store.exportDataJSON();
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Indian_Budget_Tracker_Backup_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      window.app.showToast('JSON backup downloaded');
    });

    // Import JSON
    document.getElementById('input-import-json')?.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target.result);
          this.store.importData(parsed);
          window.app.showToast('Backup restored successfully!');
          window.app.refreshCurrentView();
        } catch (err) {
          window.app.showToast('Invalid JSON backup file', true);
        }
      };
      reader.readAsText(file);
    });

    // Reset
    document.getElementById('btn-reset-data')?.addEventListener('click', () => {
      if (confirm('Are you sure you want to reset to default sample data? All unsaved data will be overwritten.')) {
        this.store.resetToDefault();
        window.app.showToast('Reset to demo data');
        window.app.refreshCurrentView();
      }
    });
  }
}
