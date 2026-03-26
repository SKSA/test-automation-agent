#!/usr/bin/env node

/**
 * Interactive Workflow Script
 *
 * This script guides you through the test automation process
 * with Claude-powered prompts at each step.
 *
 * Usage: node scripts/interactive-workflow.js
 */

const readline = require('readline');
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  cyan: '\x1b[36m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function question(prompt) {
  return new Promise((resolve) => {
    rl.question(`${colors.cyan}${prompt}${colors.reset}`, resolve);
  });
}

function executeCommand(command, description) {
  log(`\n${'='.repeat(60)}`, 'bright');
  log(`🤖 ${description}`, 'green');
  log(`${'='.repeat(60)}`, 'bright');
  log(`\nExecuting: ${command}\n`, 'yellow');

  try {
    execSync(command, { stdio: 'inherit', cwd: process.cwd() });
    return true;
  } catch (error) {
    log(`\n❌ Error executing command: ${error.message}`, 'yellow');
    return false;
  }
}

function showClaudePrompt(step, context) {
  log(`\n${'='.repeat(60)}`, 'bright');
  log(`📝 CLAUDE PROMPT - ${step}`, 'magenta');
  log(`${'='.repeat(60)}`, 'bright');
  log(`\n${context}\n`, 'blue');
}

async function runWorkflow() {
  log('\n🚀 Test Automation Interactive Workflow', 'bright');
  log('   Powered by Claude AI\n', 'cyan');

  // Step 1: Ticket Information
  const ticketKey = await question('Enter Jira ticket key (e.g., AUTH-123): ');
  if (!ticketKey) {
    log('❌ Ticket key is required!', 'yellow');
    rl.close();
    return;
  }

  const figmaUrl = await question('Enter Figma URL (press Enter to skip): ');
  const codePath = await question('Enter code path (e.g., ./src/features/auth, or Enter to skip): ');

  log('\n📋 Workflow Configuration:', 'bright');
  log(`   Ticket: ${ticketKey}`, 'cyan');
  log(`   Figma: ${figmaUrl || 'Not provided'}`, 'cyan');
  log(`   Code Path: ${codePath || 'Not provided'}`, 'cyan');

  const confirmStart = await question('\nStart workflow? (y/n): ');
  if (confirmStart.toLowerCase() !== 'y') {
    log('❌ Workflow cancelled', 'yellow');
    rl.close();
    return;
  }

  // Step 1: Read Ticket
  showClaudePrompt('Step 1: Read Jira Ticket', `
I need you to analyze the Jira ticket ${ticketKey}.

After reading the ticket, please provide:
1. A summary of what the ticket is about
2. A numbered list of acceptance criteria
3. Any important notes or requirements
4. Complexity assessment (simple/medium/complex)

This will help me understand what needs to be tested.
  `);

  await question('\n⏸️  Press Enter when ready to read ticket...');

  let command = `npm run dev generate -- -t ${ticketKey}`;
  if (figmaUrl) command += ` -f ${figmaUrl}`;
  if (codePath) command += ` -c ${codePath}`;

  const step1Success = executeCommand(command, 'Reading Jira Ticket');

  if (!step1Success) {
    log('\n❌ Failed to read ticket. Check your configuration.', 'yellow');
    rl.close();
    return;
  }

  // Step 2: Analyze Code (if path provided)
  if (codePath) {
    showClaudePrompt('Step 2: Analyze Code Implementation', `
Now analyze the code implementation at ${codePath}.

Please tell me:
1. What frameworks and libraries are detected?
2. What test-friendly selectors exist (data-testid, aria-label)?
3. What patterns are used (React hooks, API calls, routing)?
4. Which files are most relevant for testing?

This helps ensure our tests match the actual implementation.
    `);

    await question('\n⏸️  Press Enter when ready to analyze code...');

    executeCommand(
      `npm run dev analyze -- -c ${codePath}`,
      'Analyzing Code Implementation'
    );
  }

  // Step 3: Review Generated Tests
  showClaudePrompt('Step 3: Review Generated Test Cases', `
Test cases have been generated. Now I need you to:

1. Review the test cases in Google Sheets (if configured)
2. Create a coverage matrix:
   - List each acceptance criterion
   - Show which test case(s) cover it
   - Identify any gaps

3. Answer these questions:
   - Are all acceptance criteria covered?
   - Are there redundant tests?
   - What edge cases might be missing?
   - Are test priorities appropriate?

Example format:
✅ AC #1: User can login
   → Covered by: TC-001 (valid credentials), TC-002 (invalid credentials)

❌ AC #2: Password reset email
   → NOT COVERED - Need to add test case

Provide your analysis.
  `);

  await question('\n⏸️  Press Enter to continue to verification...');

  const reviewResponse = await question('\n📊 Are all acceptance criteria covered? (y/n): ');

  if (reviewResponse.toLowerCase() !== 'y') {
    log('\n⚠️  Coverage gaps identified!', 'yellow');

    showClaudePrompt('Step 3b: Identify Missing Tests', `
Based on your review, please:

1. List the missing test scenarios
2. For each missing scenario, provide:
   - What should be tested
   - Priority (High/Medium/Low)
   - Test steps outline

I'll add these to the ticket for manual test case creation or re-run generation.
    `);

    await question('\n⏸️  Press Enter to continue...');
  }

  // Step 4: Run Tests
  showClaudePrompt('Step 4: Run Automated Tests', `
Now we'll run the generated Playwright tests.

Monitor the execution and note:
1. Which tests pass/fail
2. Any error messages
3. Screenshots of failures
4. Performance issues (slow tests)

After execution completes, I'll need you to analyze the results.
  `);

  const confirmRun = await question('\n▶️  Ready to run tests? (y/n): ');

  if (confirmRun.toLowerCase() === 'y') {
    command = `npm run dev run -- -t ${ticketKey}`;
    if (figmaUrl) command += ` -f ${figmaUrl}`;
    if (codePath) command += ` -c ${codePath}`;

    executeCommand(command, 'Running Automated Tests');

    // Step 5: Analyze Results
    showClaudePrompt('Step 5: Analyze Test Results', `
Tests have completed. Check the HTML report and analyze:

1. **Summary Statistics**
   - Total tests run
   - Pass/Fail/Skip counts
   - Pass rate percentage
   - Total duration

2. **Failed Test Analysis**
   For each failure:
   - Test case ID and name
   - Error message
   - Root cause (test issue vs code issue)
   - Suggested fix

3. **Overall Assessment**
   - Is the feature ready for release?
   - What needs to be fixed?
   - Priority of fixes

4. **Recommendations**
   - Should we fix tests or code?
   - Any improvements needed?

Provide a detailed analysis report.
    `);

    await question('\n⏸️  Press Enter to view results analysis...');

    // Try to read results file
    const resultsPath = path.join(process.cwd(), 'test-results/results.json');
    if (fs.existsSync(resultsPath)) {
      const results = JSON.parse(fs.readFileSync(resultsPath, 'utf-8'));
      log('\n📊 Quick Results Summary:', 'bright');
      log(`   Location: ${resultsPath}`, 'cyan');
      log(`   Check the HTML report for detailed results\n`, 'cyan');
    }
  }

  // Step 6: Final Report
  showClaudePrompt('Step 6: Generate Final Report', `
Create a final summary for stakeholders:

## Test Automation Summary - ${ticketKey}

### Ticket Overview
- [Brief description]

### Test Coverage
- Total test cases: [number]
- Coverage: [list which ACs are covered]
- Gaps: [list any gaps]

### Test Execution Results
- Pass rate: [percentage]
- Failed tests: [list with reasons]
- Status: [Ready/Not Ready for release]

### Next Steps
1. [Action item 1]
2. [Action item 2]

### Artifacts
- HTML Report: [link]
- Google Sheets: [link]
- Jira Comment: [posted/not posted]

Provide this summary so I can share with the team.
  `);

  await question('\n⏸️  Press Enter to finish...');

  log('\n✅ Workflow Complete!', 'green');
  log('\n📄 Generated Artifacts:', 'bright');
  log('   - Test cases in Google Sheets', 'cyan');
  log('   - Test results in test-results/reports/', 'cyan');
  log('   - Jira comment with results', 'cyan');
  log('\n💡 Tip: Use Claude to analyze the HTML report and provide insights!\n', 'yellow');

  rl.close();
}

// Error handling
process.on('uncaughtException', (error) => {
  log(`\n❌ Error: ${error.message}`, 'yellow');
  rl.close();
  process.exit(1);
});

// Run the workflow
runWorkflow();
