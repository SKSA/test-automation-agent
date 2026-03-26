import JiraClient from 'jira-client';
import { config } from '../config.js';
import { JiraTicket, TestResult } from '../types/index.js';

export class JiraIntegration {
  private client: JiraClient;

  constructor() {
    this.client = new JiraClient({
      protocol: 'https',
      host: config.jira.host.replace('https://', ''),
      username: config.jira.email,
      password: config.jira.apiToken,
      apiVersion: '2',
      strictSSL: true,
    });
  }

  async getTicket(ticketKey: string): Promise<JiraTicket> {
    try {
      const issue = await this.client.findIssue(ticketKey);

      // Extract acceptance criteria from description or custom field
      const acceptanceCriteria = this.extractAcceptanceCriteria(issue.fields.description || '');

      // Look for Figma URL in description or comments
      const figmaUrl = this.extractFigmaUrl(issue.fields.description || '');

      return {
        key: issue.key,
        summary: issue.fields.summary,
        description: issue.fields.description || '',
        acceptanceCriteria,
        status: issue.fields.status.name,
        assignee: issue.fields.assignee?.displayName,
        figmaUrl,
      };
    } catch (error) {
      throw new Error(`Failed to fetch Jira ticket ${ticketKey}: ${error}`);
    }
  }

  async postTestResults(ticketKey: string, results: TestResult[]): Promise<void> {
    try {
      const passed = results.filter(r => r.status === 'passed').length;
      const failed = results.filter(r => r.status === 'failed').length;
      const total = results.length;

      const comment = this.formatTestResultsComment(passed, failed, total, results);

      await this.client.addComment(ticketKey, comment);
      console.log(`Posted test results to ${ticketKey}`);
    } catch (error) {
      throw new Error(`Failed to post test results to ${ticketKey}: ${error}`);
    }
  }

  private extractAcceptanceCriteria(description: string): string[] {
    const criteria: string[] = [];

    // Look for patterns like "Acceptance Criteria:" or "AC:"
    const acRegex = /(?:acceptance criteria|ac)[:\s]+/i;
    const match = description.match(acRegex);

    if (match) {
      const startIndex = match.index! + match[0].length;
      const remainingText = description.substring(startIndex);

      // Extract bullet points or numbered items
      const lines = remainingText.split('\n');
      for (const line of lines) {
        const trimmed = line.trim();
        // Match bullet points (-, *, •) or numbered items (1., 2.)
        if (/^[-*•]\s+/.test(trimmed) || /^\d+\.\s+/.test(trimmed)) {
          criteria.push(trimmed.replace(/^[-*•]\s+/, '').replace(/^\d+\.\s+/, ''));
        } else if (trimmed && criteria.length > 0) {
          // Continue multi-line criteria
          criteria[criteria.length - 1] += ' ' + trimmed;
        } else if (!trimmed && criteria.length > 0) {
          // Empty line might indicate end of AC section
          break;
        }
      }
    }

    return criteria;
  }

  private extractFigmaUrl(description: string): string | undefined {
    const figmaRegex = /https?:\/\/(www\.)?figma\.com\/(file|proto|design)\/[^\s)]+/i;
    const match = description.match(figmaRegex);
    return match ? match[0] : undefined;
  }

  private formatTestResultsComment(passed: number, failed: number, total: number, results: TestResult[]): string {
    const passRate = ((passed / total) * 100).toFixed(1);

    let comment = `## 🤖 Automated Test Results\n\n`;
    comment += `**Summary:**\n`;
    comment += `- Total Tests: ${total}\n`;
    comment += `- ✅ Passed: ${passed}\n`;
    comment += `- ❌ Failed: ${failed}\n`;
    comment += `- Pass Rate: ${passRate}%\n\n`;

    if (failed > 0) {
      comment += `**Failed Tests:**\n`;
      results
        .filter(r => r.status === 'failed')
        .forEach(result => {
          comment += `- ${result.testCaseId}: ${result.error || 'Unknown error'}\n`;
        });
    }

    comment += `\n_Test execution completed at ${new Date().toISOString()}_`;

    return comment;
  }
}
