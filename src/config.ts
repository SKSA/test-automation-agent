import dotenv from 'dotenv';

dotenv.config();

export const config = {
  jira: {
    host: process.env.JIRA_HOST || '',
    email: process.env.JIRA_EMAIL || '',
    apiToken: process.env.JIRA_API_TOKEN || '',
  },
  figma: {
    accessToken: process.env.FIGMA_ACCESS_TOKEN || '',
  },
  googleSheets: {
    spreadsheetId: process.env.GOOGLE_SHEETS_SPREADSHEET_ID || '',
    credentialsPath: process.env.GOOGLE_APPLICATION_CREDENTIALS || './credentials.json',
  },
  claude: {
    apiKey: process.env.ANTHROPIC_API_KEY || '',
  },
  test: {
    baseUrl: process.env.BASE_URL || 'http://localhost:3000',
    timeout: parseInt(process.env.TEST_TIMEOUT || '30000', 10),
  },
};

export function validateConfig() {
  const errors: string[] = [];

  if (!config.jira.host) errors.push('JIRA_HOST is required');
  if (!config.jira.email) errors.push('JIRA_EMAIL is required');
  if (!config.jira.apiToken) errors.push('JIRA_API_TOKEN is required');
  if (!config.figma.accessToken) errors.push('FIGMA_ACCESS_TOKEN is required');
  if (!config.googleSheets.spreadsheetId) errors.push('GOOGLE_SHEETS_SPREADSHEET_ID is required');
  if (!config.claude.apiKey) errors.push('ANTHROPIC_API_KEY is required');

  if (errors.length > 0) {
    throw new Error(`Configuration errors:\n${errors.join('\n')}`);
  }
}
