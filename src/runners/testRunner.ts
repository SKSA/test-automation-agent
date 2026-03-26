import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { TestCase, TestResult } from '../types/index.js';
import { TestCaseGenerator } from '../generators/testCaseGenerator.js';

export class TestRunner {
  private testCaseGenerator: TestCaseGenerator;
  private testsDir: string;
  private codeContext?: string;

  constructor(codeContext?: string) {
    this.testCaseGenerator = new TestCaseGenerator();
    this.testsDir = path.join(process.cwd(), 'tests');
    this.codeContext = codeContext;
    this.ensureTestsDirectory();
  }

  private ensureTestsDirectory(): void {
    if (!fs.existsSync(this.testsDir)) {
      fs.mkdirSync(this.testsDir, { recursive: true });
    }
  }

  async generateAndRunTests(testCases: TestCase[]): Promise<TestResult[]> {
    console.log(`Generating Playwright tests for ${testCases.length} test cases...`);

    // Generate test files
    for (const testCase of testCases) {
      await this.generateTestFile(testCase);
    }

    console.log('Running Playwright tests...');

    // Run tests
    const results = await this.runPlaywrightTests();

    return this.parseTestResults(results, testCases);
  }

  private async generateTestFile(testCase: TestCase): Promise<void> {
    const testCode = await this.testCaseGenerator.generatePlaywrightTest(testCase, this.codeContext);

    const fileName = `${testCase.id.toLowerCase().replace(/[^a-z0-9]/g, '-')}.spec.ts`;
    const filePath = path.join(this.testsDir, fileName);

    const fullTestCode = `import { test, expect } from '@playwright/test';

${testCode}
`;

    fs.writeFileSync(filePath, fullTestCode, 'utf-8');
    console.log(`Generated test file: ${fileName}`);
  }

  private async runPlaywrightTests(): Promise<string> {
    try {
      const output = execSync('npx playwright test --reporter=json', {
        encoding: 'utf-8',
        cwd: process.cwd(),
        stdio: ['pipe', 'pipe', 'pipe'],
      });

      return output;
    } catch (error: any) {
      // Playwright returns non-zero exit code if tests fail, but we still want the output
      return error.stdout || '';
    }
  }

  private parseTestResults(output: string, testCases: TestCase[]): TestResult[] {
    try {
      // Try to read the JSON results file
      const resultsPath = path.join(process.cwd(), 'test-results', 'results.json');

      if (fs.existsSync(resultsPath)) {
        const resultsData = JSON.parse(fs.readFileSync(resultsPath, 'utf-8'));

        return this.mapPlaywrightResults(resultsData, testCases);
      }

      // Fallback: create basic results from test cases
      return testCases.map(tc => ({
        testCaseId: tc.id,
        status: 'skipped',
        duration: 0,
        error: 'Results file not found',
        executedAt: new Date(),
      }));
    } catch (error) {
      console.error('Failed to parse test results:', error);

      return testCases.map(tc => ({
        testCaseId: tc.id,
        status: 'skipped',
        duration: 0,
        error: `Failed to parse results: ${error}`,
        executedAt: new Date(),
      }));
    }
  }

  private mapPlaywrightResults(resultsData: any, testCases: TestCase[]): TestResult[] {
    const results: TestResult[] = [];

    for (const suite of resultsData.suites || []) {
      for (const spec of suite.specs || []) {
        for (const test of spec.tests || []) {
          const testCase = testCases.find(tc =>
            test.title.includes(tc.id) || test.title.includes(tc.title)
          );

          const result: TestResult = {
            testCaseId: testCase?.id || test.title,
            status: this.mapPlaywrightStatus(test.status),
            duration: test.results?.[0]?.duration || 0,
            error: test.results?.[0]?.error?.message,
            screenshots: this.extractScreenshots(test.results?.[0]),
            videoPath: test.results?.[0]?.attachments?.find((a: any) => a.name === 'video')?.path,
            executedAt: new Date(),
          };

          results.push(result);
        }
      }
    }

    return results;
  }

  private mapPlaywrightStatus(status: string): 'passed' | 'failed' | 'skipped' {
    switch (status) {
      case 'passed':
        return 'passed';
      case 'failed':
      case 'timedOut':
        return 'failed';
      case 'skipped':
      default:
        return 'skipped';
    }
  }

  private extractScreenshots(result: any): string[] {
    if (!result?.attachments) return [];

    return result.attachments
      .filter((a: any) => a.contentType?.startsWith('image/'))
      .map((a: any) => a.path);
  }

  cleanupTestFiles(): void {
    if (fs.existsSync(this.testsDir)) {
      const files = fs.readdirSync(this.testsDir);

      for (const file of files) {
        if (file.endsWith('.spec.ts')) {
          fs.unlinkSync(path.join(this.testsDir, file));
        }
      }

      console.log('Cleaned up generated test files');
    }
  }
}
