// Google Drive Client-side REST API v3 and Google Identity Services Integration

const DRIVE_FILE_NAME = 'm3_budget_tracker_backup.json';
const DRIVE_FOLDER_MIME = 'application/vnd.google-apps.folder';

export class GDriveSyncService {
  constructor(store) {
    this.store = store;
    this.tokenClient = null;
    this.accessToken = null;
    this.isAuthorized = false;
    this.syncStatusListeners = [];
  }

  onStatusChange(listener) {
    this.syncStatusListeners.push(listener);
  }

  notifyStatus(status) {
    this.syncStatusListeners.forEach(fn => fn(status));
  }

  /**
   * Initializes Google Identity Services Token Client
   */
  initGIS(clientId) {
    if (!window.google || !window.google.accounts) {
      console.warn('Google Identity Services script not yet loaded.');
      return false;
    }

    if (!clientId) {
      return false;
    }

    try {
      this.tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: 'https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/drive.appdata',
        callback: async (tokenResponse) => {
          if (tokenResponse && tokenResponse.access_token) {
            this.accessToken = tokenResponse.access_token;
            this.isAuthorized = true;
            this.notifyStatus({ state: 'connected', message: 'Connected to Google Account' });
          } else {
            this.notifyStatus({ state: 'error', message: 'Authentication failed or dismissed' });
          }
        },
      });
      return true;
    } catch (e) {
      console.error('Error initializing GIS token client', e);
      return false;
    }
  }

  /**
   * Triggers the interactive Google sign-in modal
   */
  async requestAuth() {
    return new Promise((resolve, reject) => {
      const gdrive = this.store.getState().gdrive;
      if (!gdrive.clientId) {
        reject(new Error('Google Client ID is missing. Please enter it in Settings.'));
        return;
      }

      if (!this.tokenClient) {
        const initialized = this.initGIS(gdrive.clientId);
        if (!initialized) {
          reject(new Error('Failed to initialize Google Auth. Please check your Client ID.'));
          return;
        }
      }

      this.tokenClient.callback = async (tokenResponse) => {
        if (tokenResponse && tokenResponse.access_token) {
          this.accessToken = tokenResponse.access_token;
          this.isAuthorized = true;
          this.notifyStatus({ state: 'connected', message: 'Connected to Google Account' });
          resolve(this.accessToken);
        } else {
          this.notifyStatus({ state: 'error', message: 'Google Auth canceled' });
          reject(new Error('Authorization was not completed'));
        }
      };

      this.tokenClient.requestAccessToken({ prompt: 'consent' });
    });
  }

  /**
   * Ensure user has an active token
   */
  async ensureAuthenticated() {
    if (!this.accessToken) {
      await this.requestAuth();
    }
    return this.accessToken;
  }

  /**
   * Find or create dedicated folder in Google Drive
   */
  async getOrCreateFolder(folderName = 'BudgetTracker_Sync') {
    const token = await this.ensureAuthenticated();
    
    // Search for existing folder
    const searchUrl = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(
      `name='${folderName}' and mimeType='${DRIVE_FOLDER_MIME}' and trashed=false`
    )}&fields=files(id, name)`;

    const searchRes = await fetch(searchUrl, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const searchData = await searchRes.json();

    if (searchData.files && searchData.files.length > 0) {
      return searchData.files[0].id;
    }

    // Create new folder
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

  /**
   * Search for existing backup file in Google Drive
   */
  async findBackupFile(folderId) {
    const token = await this.ensureAuthenticated();
    const query = folderId
      ? `name='${DRIVE_FILE_NAME}' and '${folderId}' in parents and trashed=false`
      : `name='${DRIVE_FILE_NAME}' and trashed=false`;

    const searchUrl = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(
      query
    )}&fields=files(id, name, modifiedTime)`;

    const res = await fetch(searchUrl, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    if (data.files && data.files.length > 0) {
      return data.files[0];
    }
    return null;
  }

  /**
   * PUSH: Upload latest local data to Google Drive
   */
  async pushToDrive() {
    this.notifyStatus({ state: 'syncing', message: 'Backing up data to Google Drive...' });
    try {
      const token = await this.ensureAuthenticated();
      const folderId = await this.getOrCreateFolder(this.store.getState().gdrive.folderName || 'BudgetTracker_Sync');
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

      if (!res.ok) {
        throw new Error(`Upload failed with HTTP status ${res.status}`);
      }

      const fileData = await res.json();
      this.store.updateGDriveConfig({
        fileId: fileData.id,
        lastSyncTime: new Date().toISOString()
      });

      this.notifyStatus({
        state: 'success',
        message: `Successfully pushed to Google Drive at ${new Date().toLocaleTimeString('en-IN')}`
      });
      return true;
    } catch (err) {
      console.error('Google Drive Push Error:', err);
      this.notifyStatus({ state: 'error', message: `Push failed: ${err.message}` });
      throw err;
    }
  }

  /**
   * PULL: Download latest backup from Google Drive and restore locally
   */
  async pullFromDrive() {
    this.notifyStatus({ state: 'syncing', message: 'Fetching backup from Google Drive...' });
    try {
      const token = await this.ensureAuthenticated();
      const folderId = await this.getOrCreateFolder(this.store.getState().gdrive.folderName || 'BudgetTracker_Sync');
      const existingFile = await this.findBackupFile(folderId);

      if (!existingFile) {
        throw new Error('No existing backup file found in your Google Drive folder.');
      }

      const downloadUrl = `https://www.googleapis.com/drive/v3/files/${existingFile.id}?alt=media`;
      const res = await fetch(downloadUrl, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) {
        throw new Error(`Download failed with status ${res.status}`);
      }

      const jsonData = await res.json();
      this.store.importData(jsonData);
      this.store.updateGDriveConfig({
        fileId: existingFile.id,
        lastSyncTime: new Date().toISOString()
      });

      this.notifyStatus({
        state: 'success',
        message: `Successfully pulled from Google Drive (${new Date().toLocaleTimeString('en-IN')})`
      });
      return true;
    } catch (err) {
      console.error('Google Drive Pull Error:', err);
      this.notifyStatus({ state: 'error', message: `Pull failed: ${err.message}` });
      throw err;
    }
  }
}
