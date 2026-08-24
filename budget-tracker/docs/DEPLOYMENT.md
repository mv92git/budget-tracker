# Deployment Guide: GitHub Pages & Hostinger Custom Domain

This document explains how to host this static monthly budget tracker on **GitHub Pages** for free, and then connect/forward your domain hosted on **Hostinger**.

---

## Part 1: Deploy to GitHub Pages (Free Static Web Hosting)

Because this app is built 100% on standard HTML, modern CSS, and vanilla ES Modules with no build steps or backend servers needed, deploying it takes less than 2 minutes:

### Option A: Using Git Command Line
1. Initialize Git in the project root:
   ```bash
   git init
   git add .
   git commit -m "Initial commit of Indian Budget Tracker web app"
   ```
2. Create a new repository on [GitHub](https://github.com/new) (e.g. `budget-tracker`).
3. Add the remote and push to the `main` branch:
   ```bash
   git branch -M main
   git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/budget-tracker.git
   git push -u origin main
   ```
4. Enable GitHub Pages:
   - Go to your repository on GitHub: **Settings** -> **Pages** (under Code and automation).
   - Under **Build and deployment** -> **Source**, select **Deploy from a branch**.
   - Select Branch: `main` and Folder: `/ (root)`.
   - Click **Save**.
   - Your app will be live at `https://<YOUR_GITHUB_USERNAME>.github.io/budget-tracker/` in 1-2 minutes!

---

## Part 2: Connect / Forward Your Custom Domain from Hostinger

You can connect your custom domain (or subdomain, e.g. `budget.yourdomain.com`) purchased on Hostinger in two ways:

### Method 1: Hostinger DNS CNAME Forwarding to GitHub Pages (Recommended)

1. **In GitHub Repository**:
   - Go to **Settings** -> **Pages** -> **Custom domain**.
   - Enter your domain (e.g., `budget.yourdomain.com` or `yourdomain.com`) and click **Save**.
   - Check the **Enforce HTTPS** box (GitHub will automatically provision a free SSL certificate).

2. **In Hostinger Control Panel (hPanel)**:
   - Log in to [Hostinger hPanel](https://hpanel.hostinger.com).
   - Go to **Domains** -> Select your domain -> **DNS / Nameservers**.
   - **For a subdomain (e.g., `budget.yourdomain.com`)**:
     - Type: `CNAME`
     - Name: `budget`
     - Target / Points to: `<YOUR_GITHUB_USERNAME>.github.io`
     - TTL: `300` (or Default)
   - **For an Apex Root Domain (e.g., `yourdomain.com`)**:
     - Add 4 `A` records pointing to GitHub Pages IP addresses:
       - `185.199.108.153`
       - `185.199.109.153`
       - `185.199.110.153`
       - `185.199.111.153`
     - Add a `CNAME` record with Name `www` pointing to `<YOUR_GITHUB_USERNAME>.github.io`.

---

### Method 2: Direct Upload to Hostinger Web Hosting (Alternative)

If you have an active Web Hosting / Cloud Hosting plan on Hostinger and want to host directly on Hostinger servers without GitHub Pages:

1. Log in to **Hostinger hPanel**.
2. Go to **Websites** -> Manage -> **File Manager** (or connect via FTP / FileZilla).
3. Navigate to `public_html/` (or `public_html/budget/`).
4. Upload all files from this project (`index.html`, `css/`, `js/`, `assets/`).
5. Open your domain in the browser—the app is live immediately!

---

## Part 3: Google Drive OAuth Setup (for Cloud Backup)

1. Open [Google Cloud Console](https://console.cloud.google.com/).
2. Create a Project named `RupeeTrack-App`.
3. Go to **APIs & Services** -> **Enabled APIs & Services** -> Enable **Google Drive API**.
4. Go to **OAuth consent screen** -> Choose **External** -> Add your email and app name.
5. Go to **Credentials** -> **Create Credentials** -> **OAuth Client ID** -> Application Type: **Web Application**.
6. Under **Authorized JavaScript Origins**, add:
   - `https://<YOUR_GITHUB_USERNAME>.github.io`
   - `https://yourdomain.com` (or `https://budget.yourdomain.com`)
   - `http://localhost:8080` (for local development)
7. Copy the generated **Client ID** (e.g., `xxxxx.apps.googleusercontent.com`).
8. Paste this Client ID in the **Settings & Sync** tab inside the web app.
