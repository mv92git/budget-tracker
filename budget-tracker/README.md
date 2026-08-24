# RupeeTrack: Indian Monthly Budget & Wealth Tracker (₹)

A responsive, client-side web application inspired by Google Material Design 3 (M3) architecture tailored for Indian household financial management.

## ✨ Key Features

1. **Indian Rupee (₹) Financial Architecture**:
   - Built-in Lakhs (`L`) & Crores (`Cr`) formatting and standard Indian currency separators.
   - House expenses breakdown: Rent/EMI, Domestic Help salaries (Cook/Maid), Groceries, BESCOM/Tata Power electricity, Fuel, Dining.
2. **Wealth & Investment Portfolio**:
   - Monthly SIP tracking (Mutual Funds, Nifty 50, Flexi Cap).
   - Stocks, PPF (Public Provident Fund), NPS (National Pension Scheme), SGB (Sovereign Gold Bonds), Fixed Deposits.
3. **Insurance & Protection Hub**:
   - Health Insurance (Mediclaim) & Term Life policies with Sum Insured vs Annual Premium metrics.
   - Automated 30-day renewal countdown alerts.
4. **Credit Cards & Recurring Bills**:
   - Visual bank cards (HDFC, ICICI, SBI, Axis) with bill generation & payment due dates.
   - Real-time **30% Safety Utilization Gauge** to protect your credit score.
   - Monthly utility checklist with one-tap status toggles and AutoPay badges.
5. **Google Drive Cloud Sync**:
   - Direct client-side push and pull via Google Identity Services & Google Drive REST API v3.
   - Zero database required; 100% private in user's personal Google Drive folder (`BudgetTracker_Sync`).
   - Offline JSON backup download and one-click restore.

---

## 🚀 Local Development

To run the application locally:

```powershell
# Navigate to the folder
cd C:\Users\rankt\.gemini\antigravity-ide\scratch\budget-tracker

# Start a simple static server (using Python or npx serve)
python -m http.server 8080
# Or: npx serve .
```

Open `http://localhost:8080` in your web browser.
