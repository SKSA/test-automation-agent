#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import { validateConfig } from './config.js';
import { JiraIntegration } from './integrations/jira.js';
import { FigmaIntegration } from './integrations/figma.js';
import { SheetsIntegration } from './integrations/sheets.js';
import { TestCaseGenerator } from './generators/testCaseGenerator.js';
import { TestRunner } from './runners/testRunner.js';
import { TestReporter } from './reporters/testReporter.js';
import { CodeAnalyzer } from './analyzers/codeAnalyzer.js';

const program = new Command();

program
  .name('test-agent')
  .description('Automated test case generation and execution from Jira tickets and Figma designs')
  .version('1.0.0');

program
  .command('generate')
  .description('Generate test cases from a Jira ticket')
  .requiredOption('-t, --ticket <key>', 'Jira ticket key (e.g., PROJ-123)')
  .option('-f, --figma <url>', 'Figma design URL (optional)')
  .option('-c, --code-path <path>', 'Path to code implementation (file or directory)')
  .option('--no-sheets', 'Skip uploading to Google Sheets')
  .action(async (options) => {
    const spinner = ora('Initializing...').start();

    try {
      validateConfig();

      // Fetch Jira ticket
      spinner.text = 'Fetching Jira ticket...';
      const jiraIntegration = new JiraIntegration();
      const ticket = await jiraIntegration.getTicket(options.ticket);
      spinner.succeed(chalk.green(`Fetched ticket: ${ticket.key} - ${ticket.summary}`));

      // Fetch Figma design if URL provided
      let figmaDesign;
      if (options.figma || ticket.figmaUrl) {
        spinner.start('Fetching Figma design...');
        const figmaIntegration = new FigmaIntegration();
        figmaDesign = await figmaIntegration.getDesignFromUrl(options.figma || ticket.figmaUrl!);
        spinner.succeed(chalk.green(`Fetched Figma design: ${figmaDesign.name}`));
      }

      // Analyze code implementation if path provided
      let codeAnalysis;
      if (options.codePath) {
        spinner.start('Analyzing code implementation...');
        const codeAnalyzer = new CodeAnalyzer();
        codeAnalysis = await codeAnalyzer.analyzeCodebase(options.codePath);
        spinner.succeed(chalk.green(`Analyzed ${codeAnalysis.files.length} files`));
        console.log(chalk.gray(`  Frameworks: ${codeAnalysis.frameworks.join(', ') || 'None'}`));
        console.log(chalk.gray(`  Patterns: ${codeAnalysis.patterns.join(', ') || 'None'}`));
      }

      // Generate test cases
      spinner.start('Generating test cases with AI...');
      const generator = new TestCaseGenerator();
      const testCases = await generator.generateTestCases(ticket, figmaDesign, codeAnalysis);
      spinner.succeed(chalk.green(`Generated ${testCases.length} test cases`));

      // Upload to Google Sheets
      if (options.sheets) {
        spinner.start('Uploading to Google Sheets...');
        const sheetsIntegration = new SheetsIntegration();
        await sheetsIntegration.createTestCasesSheet(testCases, `Test Cases - ${ticket.key}`);
        spinner.succeed(chalk.green('Test cases uploaded to Google Sheets'));
      }

      console.log(chalk.cyan('\n📋 Generated Test Cases:'));
      testCases.forEach((tc, i) => {
        console.log(chalk.white(`${i + 1}. [${tc.priority}] ${tc.title}`));
      });

      console.log(chalk.green('\n✅ Test case generation completed!'));
    } catch (error: any) {
      spinner.fail(chalk.red(`Error: ${error.message}`));
      process.exit(1);
    }
  });

program
  .command('run')
  .description('Generate and run automated tests from a Jira ticket')
  .requiredOption('-t, --ticket <key>', 'Jira ticket key (e.g., PROJ-123)')
  .option('-f, --figma <url>', 'Figma design URL (optional)')
  .option('-c, --code-path <path>', 'Path to code implementation (file or directory)')
  .option('--no-sheets', 'Skip uploading results to Google Sheets')
  .option('--no-jira', 'Skip posting results to Jira')
  .option('--cleanup', 'Clean up generated test files after execution', true)
  .action(async (options) => {
    const spinner = ora('Initializing...').start();

    try {
      validateConfig();

      // Fetch Jira ticket
      spinner.text = 'Fetching Jira ticket...';
      const jiraIntegration = new JiraIntegration();
      const ticket = await jiraIntegration.getTicket(options.ticket);
      spinner.succeed(chalk.green(`Fetched ticket: ${ticket.key} - ${ticket.summary}`));

      // Fetch Figma design
      let figmaDesign;
      if (options.figma || ticket.figmaUrl) {
        spinner.start('Fetching Figma design...');
        const figmaIntegration = new FigmaIntegration();
        figmaDesign = await figmaIntegration.getDesignFromUrl(options.figma || ticket.figmaUrl!);
        spinner.succeed(chalk.green(`Fetched Figma design: ${figmaDesign.name}`));
      }

      // Analyze code implementation if path provided
      let codeAnalysis;
      let codeContext;
      if (options.codePath) {
        spinner.start('Analyzing code implementation...');
        const codeAnalyzer = new CodeAnalyzer();
        codeAnalysis = await codeAnalyzer.analyzeCodebase(options.codePath);
        codeContext = codeAnalyzer.generateCodeContext(codeAnalysis);
        spinner.succeed(chalk.green(`Analyzed ${codeAnalysis.files.length} files`));
        console.log(chalk.gray(`  Frameworks: ${codeAnalysis.frameworks.join(', ') || 'None'}`));
        console.log(chalk.gray(`  Patterns: ${codeAnalysis.patterns.join(', ') || 'None'}`));
      }

      // Generate test cases
      spinner.start('Generating test cases with AI...');
      const generator = new TestCaseGenerator();
      const testCases = await generator.generateTestCases(ticket, figmaDesign, codeAnalysis);
      spinner.succeed(chalk.green(`Generated ${testCases.length} test cases`));

      // Run tests
      spinner.start('Running Playwright tests...');
      const runner = new TestRunner(codeContext);
      const results = await runner.generateAndRunTests(testCases);
      spinner.succeed(chalk.green('Tests execution completed'));

      // Generate report
      const reporter = new TestReporter();
      const report = reporter.generateReport(results);
      reporter.printSummary(report);

      const htmlPath = reporter.saveHtmlReport(report);
      const jsonPath = reporter.saveJsonReport(report);

      console.log(chalk.cyan(`\n📄 Reports generated:`));
      console.log(chalk.white(`  HTML: ${htmlPath}`));
      console.log(chalk.white(`  JSON: ${jsonPath}`));

      // Upload to Google Sheets
      if (options.sheets) {
        spinner.start('Uploading results to Google Sheets...');
        const sheetsIntegration = new SheetsIntegration();
        await sheetsIntegration.createTestCasesSheet(testCases, `Test Cases - ${ticket.key}`);
        await sheetsIntegration.updateTestResults(results, `Test Results - ${ticket.key}`);
        spinner.succeed(chalk.green('Results uploaded to Google Sheets'));
      }

      // Post to Jira
      if (options.jira) {
        spinner.start('Posting results to Jira...');
        await jiraIntegration.postTestResults(ticket.key, results);
        spinner.succeed(chalk.green('Results posted to Jira ticket'));
      }

      // Cleanup
      if (options.cleanup) {
        runner.cleanupTestFiles();
      }

      console.log(chalk.green('\n✅ Test automation completed!'));
    } catch (error: any) {
      spinner.fail(chalk.red(`Error: ${error.message}`));
      process.exit(1);
    }
  });

program
  .command('test')
  .description('Run existing Playwright tests')
  .action(async () => {
    const spinner = ora('Running tests...').start();

    try {
      const runner = new TestRunner();
      const testCases: any[] = []; // Empty array as we're running existing tests
      const results = await runner.generateAndRunTests(testCases);

      const reporter = new TestReporter();
      const report = reporter.generateReport(results);
      reporter.printSummary(report);

      const htmlPath = reporter.saveHtmlReport(report);
      console.log(chalk.cyan(`\n📄 Report: ${htmlPath}`));

      spinner.succeed(chalk.green('Tests completed'));
    } catch (error: any) {
      spinner.fail(chalk.red(`Error: ${error.message}`));
      process.exit(1);
    }
  });

program
  .command('analyze')
  .description('Analyze code implementation')
  .requiredOption('-c, --code-path <path>', 'Path to code implementation (file or directory)')
  .option('--max-files <number>', 'Maximum number of files to analyze', '50')
  .action(async (options) => {
    const spinner = ora('Analyzing code...').start();

    try {
      const codeAnalyzer = new CodeAnalyzer();
      const analysis = await codeAnalyzer.analyzeCodebase(options.codePath, parseInt(options.maxFiles));

      spinner.succeed(chalk.green('Code analysis completed'));

      console.log(chalk.cyan('\n📊 Code Analysis Results:\n'));
      console.log(chalk.white(analysis.summary));

      console.log(chalk.cyan('\n📁 File Structure:'));
      console.log(chalk.gray(analysis.structure));

      if (analysis.files.length > 0) {
        console.log(chalk.cyan('\n📄 Analyzed Files:'));
        analysis.files.forEach((file, i) => {
          console.log(chalk.white(`  ${i + 1}. ${file.relativePath} (${file.language})`));
        });
      }
    } catch (error: any) {
      spinner.fail(chalk.red(`Error: ${error.message}`));
      process.exit(1);
    }
  });

program
  .command('config')
  .description('Validate configuration')
  .action(() => {
    try {
      validateConfig();
      console.log(chalk.green('✅ Configuration is valid!'));
    } catch (error: any) {
      console.log(chalk.red(`❌ ${error.message}`));
      process.exit(1);
    }
  });

program.parse();
