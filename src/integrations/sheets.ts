import { google } from 'googleapis';
import { config } from '../config.js';
import { TestCase, TestResult } from '../types/index.js';
import fs from 'fs';

export class SheetsIntegration {
  private sheets;
  private auth;

  async initialize() {
    try {
      const credentials = JSON.parse(fs.readFileSync(config.googleSheets.credentialsPath, 'utf-8'));

      this.auth = new google.auth.GoogleAuth({
        credentials,
        scopes: ['https://www.googleapis.com/auth/spreadsheets'],
      });

      this.sheets = google.sheets({ version: 'v4', auth: this.auth });
    } catch (error) {
      throw new Error(`Failed to initialize Google Sheets: ${error}`);
    }
  }

  async createTestCasesSheet(testCases: TestCase[], sheetName: string = 'Test Cases'): Promise<void> {
    if (!this.sheets) await this.initialize();

    try {
      // Check if sheet exists, create if not
      await this.ensureSheetExists(sheetName);

      // Prepare header row
      const headers = ['ID', 'Title', 'Description', 'Steps', 'Expected Result', 'Priority', 'Tags', 'Jira Ticket'];

      // Prepare data rows
      const rows = testCases.map(tc => [
        tc.id,
        tc.title,
        tc.description,
        tc.steps.map(s => `${s.action}${s.expected ? ` → ${s.expected}` : ''}`).join('\n'),
        tc.expectedResult,
        tc.priority,
        tc.tags.join(', '),
        tc.jiraTicketKey || '',
      ]);

      // Clear existing content and write new data
      await this.sheets.spreadsheets.values.clear({
        spreadsheetId: config.googleSheets.spreadsheetId,
        range: `${sheetName}!A1:Z1000`,
      });

      await this.sheets.spreadsheets.values.update({
        spreadsheetId: config.googleSheets.spreadsheetId,
        range: `${sheetName}!A1`,
        valueInputOption: 'RAW',
        requestBody: {
          values: [headers, ...rows],
        },
      });

      // Format header row
      await this.formatHeaderRow(sheetName);

      console.log(`Created ${testCases.length} test cases in sheet: ${sheetName}`);
    } catch (error) {
      throw new Error(`Failed to create test cases sheet: ${error}`);
    }
  }

  async updateTestResults(results: TestResult[], sheetName: string = 'Test Results'): Promise<void> {
    if (!this.sheets) await this.initialize();

    try {
      await this.ensureSheetExists(sheetName);

      const headers = ['Test Case ID', 'Status', 'Duration (ms)', 'Error', 'Executed At'];

      const rows = results.map(r => [
        r.testCaseId,
        r.status,
        r.duration.toString(),
        r.error || '',
        r.executedAt.toISOString(),
      ]);

      // Append results (keep history)
      const existingData = await this.sheets.spreadsheets.values.get({
        spreadsheetId: config.googleSheets.spreadsheetId,
        range: `${sheetName}!A1:E1`,
      });

      const startRow = existingData.data.values ? 1 : 1;

      if (startRow === 1) {
        // First time - add headers
        await this.sheets.spreadsheets.values.update({
          spreadsheetId: config.googleSheets.spreadsheetId,
          range: `${sheetName}!A1`,
          valueInputOption: 'RAW',
          requestBody: {
            values: [headers, ...rows],
          },
        });
        await this.formatHeaderRow(sheetName);
      } else {
        // Append to existing data
        await this.sheets.spreadsheets.values.append({
          spreadsheetId: config.googleSheets.spreadsheetId,
          range: `${sheetName}!A:E`,
          valueInputOption: 'RAW',
          requestBody: {
            values: rows,
          },
        });
      }

      console.log(`Updated ${results.length} test results in sheet: ${sheetName}`);
    } catch (error) {
      throw new Error(`Failed to update test results: ${error}`);
    }
  }

  private async ensureSheetExists(sheetName: string): Promise<void> {
    try {
      const response = await this.sheets.spreadsheets.get({
        spreadsheetId: config.googleSheets.spreadsheetId,
      });

      const sheetExists = response.data.sheets?.some(
        sheet => sheet.properties?.title === sheetName
      );

      if (!sheetExists) {
        await this.sheets.spreadsheets.batchUpdate({
          spreadsheetId: config.googleSheets.spreadsheetId,
          requestBody: {
            requests: [
              {
                addSheet: {
                  properties: {
                    title: sheetName,
                  },
                },
              },
            ],
          },
        });
      }
    } catch (error) {
      throw new Error(`Failed to ensure sheet exists: ${error}`);
    }
  }

  private async formatHeaderRow(sheetName: string): Promise<void> {
    try {
      const response = await this.sheets.spreadsheets.get({
        spreadsheetId: config.googleSheets.spreadsheetId,
      });

      const sheet = response.data.sheets?.find(
        s => s.properties?.title === sheetName
      );

      if (sheet && sheet.properties?.sheetId !== undefined) {
        await this.sheets.spreadsheets.batchUpdate({
          spreadsheetId: config.googleSheets.spreadsheetId,
          requestBody: {
            requests: [
              {
                repeatCell: {
                  range: {
                    sheetId: sheet.properties.sheetId,
                    startRowIndex: 0,
                    endRowIndex: 1,
                  },
                  cell: {
                    userEnteredFormat: {
                      backgroundColor: { red: 0.2, green: 0.2, blue: 0.2 },
                      textFormat: {
                        foregroundColor: { red: 1, green: 1, blue: 1 },
                        bold: true,
                      },
                    },
                  },
                  fields: 'userEnteredFormat(backgroundColor,textFormat)',
                },
              },
            ],
          },
        });
      }
    } catch (error) {
      console.error('Failed to format header row:', error);
    }
  }
}
