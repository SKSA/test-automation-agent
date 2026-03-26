import Anthropic from '@anthropic-ai/sdk';
import { config } from '../config.js';
import { JiraTicket, FigmaDesign, TestCase } from '../types/index.js';
import { CodeAnalysis } from '../analyzers/codeAnalyzer.js';

export class TestCaseGenerator {
  private anthropic: Anthropic;

  constructor() {
    this.anthropic = new Anthropic({
      apiKey: config.claude.apiKey,
    });
  }

  async generateTestCases(
    ticket: JiraTicket,
    figmaDesign?: FigmaDesign,
    codeAnalysis?: CodeAnalysis
  ): Promise<TestCase[]> {
    const prompt = this.buildPrompt(ticket, figmaDesign, codeAnalysis);

    try {
      const message = await this.anthropic.messages.create({
        model: 'claude-sonnet-4-6',
        max_tokens: 4000,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
      });

      const content = message.content[0];
      if (content.type === 'text') {
        return this.parseTestCases(content.text, ticket.key);
      }

      throw new Error('Unexpected response format from Claude');
    } catch (error) {
      throw new Error(`Failed to generate test cases: ${error}`);
    }
  }

  private buildPrompt(ticket: JiraTicket, figmaDesign?: FigmaDesign, codeAnalysis?: CodeAnalysis): string {
    let prompt = `You are a QA automation expert. Generate comprehensive test cases for the following Jira ticket.

# Jira Ticket: ${ticket.key}
**Summary:** ${ticket.summary}

**Description:**
${ticket.description}

**Acceptance Criteria:**
${ticket.acceptanceCriteria.map((ac, i) => `${i + 1}. ${ac}`).join('\n')}
`;

    if (figmaDesign) {
      prompt += `\n\n# Figma Design
**File Name:** ${figmaDesign.name}

**Screens:**
${figmaDesign.screens.map((s, i) => `${i + 1}. ${s.name}`).join('\n')}

**Components:**
${figmaDesign.components.map((c, i) => `${i + 1}. ${c.name}${c.description ? ` - ${c.description}` : ''}`).join('\n')}
`;
    }

    if (codeAnalysis) {
      prompt += `\n\n# Code Implementation Context

The actual code implementation has been analyzed. Use this to generate more accurate and relevant test cases that match the real implementation.

${codeAnalysis.summary}

**Detected Frameworks:**
${codeAnalysis.frameworks.length > 0 ? codeAnalysis.frameworks.map(f => `- ${f}`).join('\n') : '- None detected'}

**Code Patterns:**
${codeAnalysis.patterns.length > 0 ? codeAnalysis.patterns.map(p => `- ${p}`).join('\n') : '- None detected'}

**File Structure:**
\`\`\`
${codeAnalysis.structure}
\`\`\`

**Key Implementation Details:**
Based on the code analysis, ensure your test cases:
- Use the correct selectors that match the actual implementation (e.g., data-testid, aria-labels, class names)
- Test the actual components and functions found in the codebase
- Consider the frameworks and libraries being used
- Match the routing and navigation patterns in the code
- Test form handling as implemented (formik, react-hook-form, etc.)
- Validate API calls and data fetching patterns
- Consider the state management approach being used
`;
    }

    prompt += `\n\n# Task
Generate detailed test cases that cover:
1. Happy path scenarios
2. Edge cases
3. Error handling
4. UI/UX validations (if Figma design is provided)
5. Accessibility considerations
${codeAnalysis ? '6. Implementation-specific scenarios based on the actual code' : ''}

For each test case, provide:
- A clear, descriptive title
- Description of what is being tested
- Detailed steps to execute${codeAnalysis ? ' that match the actual implementation' : ''}
- Expected results
- Priority (High/Medium/Low)
- Relevant tags

${codeAnalysis ? 'IMPORTANT: Generate test steps that use actual selectors, component names, and patterns found in the code implementation.' : ''}

Return the test cases in the following JSON format:
\`\`\`json
{
  "testCases": [
    {
      "title": "Test case title",
      "description": "What this test validates",
      "steps": [
        {
          "action": "Action to perform",
          "data": "Test data (optional)",
          "expected": "Expected outcome of this step (optional)"
        }
      ],
      "expectedResult": "Overall expected result",
      "priority": "High|Medium|Low",
      "tags": ["tag1", "tag2"]
    }
  ]
}
\`\`\`

Generate between 5-15 test cases depending on the complexity.`;

    return prompt;
  }

  private parseTestCases(response: string, jiraTicketKey: string): TestCase[] {
    try {
      // Extract JSON from code blocks if present
      const jsonMatch = response.match(/```json\n([\s\S]*?)\n```/);
      const jsonString = jsonMatch ? jsonMatch[1] : response;

      const parsed = JSON.parse(jsonString);
      const testCases = parsed.testCases || [];

      return testCases.map((tc: any, index: number) => ({
        id: `TC-${jiraTicketKey}-${String(index + 1).padStart(3, '0')}`,
        title: tc.title,
        description: tc.description,
        steps: tc.steps || [],
        expectedResult: tc.expectedResult,
        priority: tc.priority || 'Medium',
        tags: tc.tags || [],
        jiraTicketKey,
      }));
    } catch (error) {
      throw new Error(`Failed to parse test cases from response: ${error}\n\nResponse:\n${response}`);
    }
  }

  async generatePlaywrightTest(testCase: TestCase, codeContext?: string): Promise<string> {
    let prompt = `Generate a Playwright test implementation for the following test case:

**Test Case ID:** ${testCase.id}
**Title:** ${testCase.title}
**Description:** ${testCase.description}

**Steps:**
${testCase.steps.map((step, i) => `${i + 1}. ${step.action}${step.data ? ` (Data: ${step.data})` : ''}${step.expected ? ` → ${step.expected}` : ''}`).join('\n')}

**Expected Result:** ${testCase.expectedResult}
`;

    if (codeContext) {
      prompt += `\n**Code Implementation Context:**
${codeContext}

Use the actual implementation details (selectors, component names, patterns) from the code when writing the test.
`;
    }

    prompt += `
Generate a complete Playwright test in TypeScript that:
1. Uses best practices
2. Includes proper assertions
3. Has good error handling
4. Takes screenshots on failures
5. Uses descriptive test names
${codeContext ? '6. Uses actual selectors and patterns from the code implementation' : ''}

Return ONLY the test code without markdown formatting.`;

    try {
      const message = await this.anthropic.messages.create({
        model: 'claude-sonnet-4-6',
        max_tokens: 2000,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
      });

      const content = message.content[0];
      if (content.type === 'text') {
        // Remove code block markers if present
        return content.text.replace(/```typescript\n?/, '').replace(/```\n?$/, '').trim();
      }

      throw new Error('Unexpected response format from Claude');
    } catch (error) {
      throw new Error(`Failed to generate Playwright test: ${error}`);
    }
  }
}
