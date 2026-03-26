# Quick Setup Guide

Follow these steps to get your Test Automation Agent up and running in 15 minutes.

## Step 1: Install Dependencies (2 min)

```bash
cd test-automation-agent
npm install
npx playwright install
```

## Step 2: Get API Credentials (10 min)

### A. Jira API Token (2 min)

1. Visit: https://id.atlassian.com/manage-profile/security/api-tokens
2. Click "Create API token"
3. Name it: "Test Automation Agent"
4. **Copy the token** (you'll need it in Step 3)

Your Jira host URL format:
```
https://your-company.atlassian.net
```

### B. Figma Access Token (2 min)

1. Open Figma → Click your profile → Settings
2. Scroll to "Personal Access Tokens"
3. Click "Generate new token"
4. Name it: "Test Automation"
5. **Copy the token**

### C. Google Sheets API (4 min)

1. Go to: https://console.cloud.google.com/
2. Create a new project (or select existing)
3. Search for "Google Sheets API" and enable it
4. Go to "Credentials" → "Create Credentials" → "Service Account"
5. Fill in the service account details
6. Click "Done"
7. Click on the created service account
8. Go to "Keys" tab → "Add Key" → "Create new key" → JSON
9. Download the JSON file
10. Save it as `credentials.json` in the project root

**Important**: Copy the service account email (looks like `project-name@project-id.iam.gserviceaccount.com`)

### D. Anthropic API Key (2 min)

1. Sign up at: https://console.anthropic.com/
2. Go to "API Keys"
3. Click "Create Key"
4. **Copy the key** (starts with `sk-ant-`)

## Step 3: Configure Environment (2 min)

1. Copy the example environment file:
```bash
cp .env.example .env
```

2. Edit `.env` with your credentials:
```env
JIRA_HOST=https://your-company.atlassian.net
JIRA_EMAIL=your-email@company.com
JIRA_API_TOKEN=paste-your-jira-token-here

FIGMA_ACCESS_TOKEN=paste-your-figma-token-here

GOOGLE_SHEETS_SPREADSHEET_ID=will-add-in-step-4
GOOGLE_APPLICATION_CREDENTIALS=./credentials.json

ANTHROPIC_API_KEY=sk-ant-paste-your-key-here

BASE_URL=http://localhost:3000
```

## Step 4: Create Google Spreadsheet (1 min)

1. Create a new Google Spreadsheet: https://sheets.google.com/
2. Name it: "Test Automation Results"
3. Copy the Spreadsheet ID from URL:
   ```
   https://docs.google.com/spreadsheets/d/{THIS_IS_THE_ID}/edit
   ```
4. **Share the spreadsheet** with your service account email (from Step 2C)
   - Click "Share" button
   - Paste the service account email
   - Give "Editor" permission
5. Add the Spreadsheet ID to `.env`:
   ```env
   GOOGLE_SHEETS_SPREADSHEET_ID=your-spreadsheet-id-here
   ```

## Step 5: Verify Setup (30 sec)

```bash
npm run dev config
```

You should see:
```
✅ Configuration is valid!
```

If you see errors, double-check your `.env` file.

## Step 6: Test Run (30 sec)

Try generating test cases for a real Jira ticket:

```bash
npm run dev generate -- -t YOUR-TICKET-KEY
```

Replace `YOUR-TICKET-KEY` with an actual Jira ticket (e.g., `PROJ-123`).

---

## Checklist

- [ ] Node.js installed
- [ ] Dependencies installed (`npm install`)
- [ ] Playwright browsers installed
- [ ] Jira API token obtained
- [ ] Figma access token obtained
- [ ] Google Sheets API enabled
- [ ] Service account created
- [ ] `credentials.json` downloaded and saved
- [ ] Google Spreadsheet created
- [ ] Spreadsheet shared with service account
- [ ] Anthropic API key obtained
- [ ] `.env` file created and configured
- [ ] Configuration validated (`npm run dev config`)

---

## Quick Commands Reference

```bash
# Validate configuration
npm run dev config

# Generate test cases only
npm run dev generate -- -t TICKET-KEY

# Generate and run full automation
npm run dev run -- -t TICKET-KEY

# Run existing tests
npm test
```

---

## Troubleshooting

### Can't find credentials.json
- Make sure you downloaded it from Google Cloud Console
- Save it in the project root directory
- Check the path in `.env`: `GOOGLE_APPLICATION_CREDENTIALS=./credentials.json`

### Google Sheets permission error
- Ensure you shared the spreadsheet with the service account email
- Give "Editor" permission (not just "Viewer")
- Wait 1-2 minutes for permissions to propagate

### Jira authentication failed
- Verify your email and API token are correct
- Check the JIRA_HOST format (include `https://` and `.atlassian.net`)
- Make sure you have access to the Jira ticket

### Figma file not found
- Verify your Figma token is correct
- Ensure you have view access to the file
- Check if the Figma URL is properly formatted

### Anthropic API error
- Verify your API key starts with `sk-ant-`
- Check if you have available credits
- Ensure there are no extra spaces in the key

---

## What's Next?

Once setup is complete, you can:

1. **Try the full workflow**: `npm run dev run -- -t YOUR-TICKET-KEY`
2. **Check Google Sheets** for generated test cases
3. **View HTML report** in `test-results/reports/`
4. **Check Jira ticket** for posted test results

For detailed usage instructions, see [README.md](./README.md).
