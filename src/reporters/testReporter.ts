import fs from 'fs';
import path from 'path';
import { TestResult, TestReport } from '../types/index.js';

export class TestReporter {
  private reportsDir: string;

  constructor() {
    this.reportsDir = path.join(process.cwd(), 'test-results', 'reports');
    this.ensureReportsDirectory();
  }

  private ensureReportsDirectory(): void {
    if (!fs.existsSync(this.reportsDir)) {
      fs.mkdirSync(this.reportsDir, { recursive: true });
    }
  }

  generateReport(results: TestResult[]): TestReport {
    const summary = {
      total: results.length,
      passed: results.filter(r => r.status === 'passed').length,
      failed: results.filter(r => r.status === 'failed').length,
      skipped: results.filter(r => r.status === 'skipped').length,
      duration: results.reduce((sum, r) => sum + r.duration, 0),
    };

    return {
      summary,
      results,
      generatedAt: new Date(),
    };
  }

  saveJsonReport(report: TestReport): string {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const fileName = `test-report-${timestamp}.json`;
    const filePath = path.join(this.reportsDir, fileName);

    fs.writeFileSync(filePath, JSON.stringify(report, null, 2), 'utf-8');

    console.log(`JSON report saved: ${filePath}`);
    return filePath;
  }

  saveHtmlReport(report: TestReport): string {
    const html = this.generateHtml(report);
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const fileName = `test-report-${timestamp}.html`;
    const filePath = path.join(this.reportsDir, fileName);

    fs.writeFileSync(filePath, html, 'utf-8');

    console.log(`HTML report saved: ${filePath}`);
    return filePath;
  }

  private generateHtml(report: TestReport): string {
    const passRate = ((report.summary.passed / report.summary.total) * 100).toFixed(1);

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Test Report - ${report.generatedAt.toISOString()}</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
      background: #f5f5f5;
      padding: 20px;
      color: #333;
    }
    .container {
      max-width: 1200px;
      margin: 0 auto;
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      overflow: hidden;
    }
    .header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 30px;
    }
    h1 {
      font-size: 28px;
      margin-bottom: 10px;
    }
    .timestamp {
      opacity: 0.9;
      font-size: 14px;
    }
    .summary {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      padding: 30px;
      background: #f9f9f9;
    }
    .summary-card {
      background: white;
      padding: 20px;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.05);
    }
    .summary-card h3 {
      font-size: 14px;
      color: #666;
      margin-bottom: 10px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .summary-card .value {
      font-size: 32px;
      font-weight: bold;
      color: #333;
    }
    .summary-card.passed .value { color: #10b981; }
    .summary-card.failed .value { color: #ef4444; }
    .summary-card.skipped .value { color: #f59e0b; }
    .results {
      padding: 30px;
    }
    .results h2 {
      margin-bottom: 20px;
      color: #333;
    }
    table {
      width: 100%;
      border-collapse: collapse;
    }
    th {
      background: #f3f4f6;
      padding: 12px;
      text-align: left;
      font-weight: 600;
      color: #4b5563;
      border-bottom: 2px solid #e5e7eb;
    }
    td {
      padding: 12px;
      border-bottom: 1px solid #e5e7eb;
    }
    .status {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
    }
    .status.passed {
      background: #d1fae5;
      color: #065f46;
    }
    .status.failed {
      background: #fee2e2;
      color: #991b1b;
    }
    .status.skipped {
      background: #fef3c7;
      color: #92400e;
    }
    .error {
      color: #dc2626;
      font-size: 13px;
      font-family: monospace;
      margin-top: 4px;
    }
    .duration {
      color: #6b7280;
      font-size: 14px;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🤖 Test Automation Report</h1>
      <div class="timestamp">Generated: ${report.generatedAt.toLocaleString()}</div>
    </div>

    <div class="summary">
      <div class="summary-card">
        <h3>Total Tests</h3>
        <div class="value">${report.summary.total}</div>
      </div>
      <div class="summary-card passed">
        <h3>Passed</h3>
        <div class="value">${report.summary.passed}</div>
      </div>
      <div class="summary-card failed">
        <h3>Failed</h3>
        <div class="value">${report.summary.failed}</div>
      </div>
      <div class="summary-card skipped">
        <h3>Skipped</h3>
        <div class="value">${report.summary.skipped}</div>
      </div>
      <div class="summary-card">
        <h3>Pass Rate</h3>
        <div class="value">${passRate}%</div>
      </div>
      <div class="summary-card">
        <h3>Duration</h3>
        <div class="value">${(report.summary.duration / 1000).toFixed(1)}s</div>
      </div>
    </div>

    <div class="results">
      <h2>Test Results</h2>
      <table>
        <thead>
          <tr>
            <th>Test Case ID</th>
            <th>Status</th>
            <th>Duration</th>
            <th>Error</th>
          </tr>
        </thead>
        <tbody>
          ${report.results.map(result => `
            <tr>
              <td>${result.testCaseId}</td>
              <td><span class="status ${result.status}">${result.status}</span></td>
              <td class="duration">${(result.duration / 1000).toFixed(2)}s</td>
              <td>
                ${result.error ? `<div class="error">${this.escapeHtml(result.error)}</div>` : '-'}
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  </div>
</body>
</html>`;
  }

  private escapeHtml(text: string): string {
    const map: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;',
    };
    return text.replace(/[&<>"']/g, m => map[m]);
  }

  printSummary(report: TestReport): void {
    console.log('\n' + '='.repeat(60));
    console.log('📊 TEST SUMMARY');
    console.log('='.repeat(60));
    console.log(`Total Tests:  ${report.summary.total}`);
    console.log(`✅ Passed:    ${report.summary.passed}`);
    console.log(`❌ Failed:    ${report.summary.failed}`);
    console.log(`⏭️  Skipped:   ${report.summary.skipped}`);
    console.log(`⏱️  Duration:  ${(report.summary.duration / 1000).toFixed(2)}s`);
    console.log(`📈 Pass Rate: ${((report.summary.passed / report.summary.total) * 100).toFixed(1)}%`);
    console.log('='.repeat(60) + '\n');
  }
}
