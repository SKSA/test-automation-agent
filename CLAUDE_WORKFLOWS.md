# Claude Workflows Guide

## Using Test Automation Agent with Claude Comments

This guide shows how to integrate the test automation agent with Claude through step-by-step prompts/comments, where each operation is a separate Claude interaction.

## Table of Contents
1. [Interactive Workflow](#interactive-workflow)
2. [Claude Code Integration](#claude-code-integration)
3. [Claude API Integration](#claude-api-integration)
4. [Workflow Templates](#workflow-templates)

---

## Interactive Workflow

### Method 1: Step-by-Step with Claude Code

Use Claude Code to execute each step interactively:

#### Step 1: Read and Analyze Jira Ticket

**Claude Comment/Prompt:**
```
Read the Jira ticket AUTH-123 and extract:
1. Summary
2. Description
3. Acceptance criteria
4. Any linked Figma URLs

Use the command: npm run dev generate -- -t AUTH-123
Then summarize what you found.
```

**What Claude Does:**
- Executes the command
- Reads the ticket
- Summarizes acceptance criteria
- Identifies any Figma links

---

#### Step 2: Analyze Code Implementation (Optional)

**Claude Comment/Prompt:**
```
Analyze the code implementation at ./src/features/auth/LoginForm.tsx

Use: npm run dev analyze -- -c ./src/features/auth

Then tell me:
1. What frameworks are detected?
2. What test selectors exist (data-testid)?
3. What patterns are used (hooks, API calls, etc)?
```

**What Claude Does:**
- Runs code analysis
- Reports frameworks and patterns
- Lists available selectors
- Suggests which files are relevant

---

#### Step 3: Generate Test Cases

**Claude Comment/Prompt:**
```
Generate test cases for AUTH-123 based on:
- The Jira acceptance criteria
- The code implementation at ./src/features/auth
- Any Figma designs you found

Use: npm run dev generate -- -t AUTH-123 -c ./src/features/auth

Review the generated test cases and tell me if they cover all acceptance criteria.
```

**What Claude Does:**
- Generates test cases
- Lists all test cases with priorities
- Maps test cases to acceptance criteria
- Identifies any gaps

---

#### Step 4: Verify Test Coverage

**Claude Comment/Prompt:**
```
Compare the generated test cases against the acceptance criteria from AUTH-123.

For each acceptance criterion, tell me:
1. Which test case(s) cover it
2. Are there any gaps?
3. Are there any edge cases we should add?
```

**What Claude Does:**
- Creates a coverage matrix
- Identifies missing tests
- Suggests additional test cases
- Provides a completeness score

---

#### Step 5: Run Tests

**Claude Comment/Prompt:**
```
Run the generated tests for AUTH-123:

Use: npm run dev run -- -t AUTH-123 -c ./src/features/auth

Then analyze the results and tell me:
1. How many tests passed/failed?
2. What are the failure reasons?
3. Do we need to fix the tests or the code?
```

**What Claude Does:**
- Executes tests
- Analyzes results
- Categorizes failures
- Suggests fixes

---

#### Step 6: Post Results

**Claude Comment/Prompt:**
```
The tests have run. Now:
1. Post the results to Jira ticket AUTH-123
2. Update Google Sheets with test cases and results
3. Generate an HTML report

Confirm when done and provide links to the report.
```

**What Claude Does:**
- Posts to Jira
- Updates Sheets
- Generates report
- Provides links

---

## Claude Code Integration

### Create a `.claude/commands` Directory

Create custom commands for Claude Code:

```bash
mkdir -p .claude/commands
```

### Command 1: Read Ticket

**`.claude/commands/read-ticket.md`:**
```markdown
# Read Jira Ticket

**Usage:** /read-ticket TICKET-123

## What to do:
1. Run: `npm run dev generate -- -t {{TICKET_KEY}}`
2. Extract and summarize:
   - Summary
   - Description
   - Acceptance criteria (numbered list)
   - Figma URLs (if any)
3. Present in a clear, structured format

## Output format:
```
📋 Jira Ticket: {{TICKET_KEY}}
**Summary:** [summary here]

**Acceptance Criteria:**
1. [criterion 1]
2. [criterion 2]
...

**Figma Design:** [URL or "None"]
```
```

### Command 2: Analyze Code

**`.claude/commands/analyze-code.md`:**
```markdown
# Analyze Code Implementation

**Usage:** /analyze-code ./src/path

## What to do:
1. Run: `npm run dev analyze -- -c {{CODE_PATH}}`
2. Report findings:
   - Frameworks detected
   - Code patterns identified
   - Test selectors found (data-testid, aria-label)
   - File structure

## Output format:
```
💻 Code Analysis: {{CODE_PATH}}

**Frameworks:** [list]
**Patterns:** [list]
**Test Selectors:**
- [selector 1]
- [selector 2]

**Key Files:**
- [file 1]
- [file 2]
```
```

### Command 3: Generate Tests

**`.claude/commands/generate-tests.md`:**
```markdown
# Generate Test Cases

**Usage:** /generate-tests TICKET-123 ./src/path

## What to do:
1. Run: `npm run dev generate -- -t {{TICKET_KEY}} -c {{CODE_PATH}}`
2. List all generated test cases with:
   - ID
   - Title
   - Priority
   - Which acceptance criterion it covers

## Output format:
```
🧪 Generated Test Cases for {{TICKET_KEY}}

1. [High] TC-001: [title]
   → Covers AC #1, #2

2. [Medium] TC-002: [title]
   → Covers AC #3
...

**Coverage Summary:**
- AC #1: ✅ Covered by TC-001
- AC #2: ✅ Covered by TC-001
- AC #3: ✅ Covered by TC-002
```
```

### Command 4: Verify Coverage

**`.claude/commands/verify-coverage.md`:**
```markdown
# Verify Test Coverage

**Usage:** /verify-coverage TICKET-123

## What to do:
1. Read the acceptance criteria from Jira ticket
2. Read the generated test cases
3. Create a coverage matrix
4. Identify gaps

## Output format:
```
✅ Coverage Analysis for {{TICKET_KEY}}

| Acceptance Criterion | Test Cases | Status |
|---------------------|------------|--------|
| AC #1: [criterion]  | TC-001     | ✅ Covered |
| AC #2: [criterion]  | TC-002, TC-003 | ✅ Covered |
| AC #3: [criterion]  | -          | ❌ Missing |

**Gaps:**
- AC #3 needs test coverage

**Recommendations:**
- Add test case for [specific scenario]
```
```

### Command 5: Run and Analyze

**`.claude/commands/run-tests.md`:**
```markdown
# Run Tests and Analyze Results

**Usage:** /run-tests TICKET-123 ./src/path

## What to do:
1. Run: `npm run dev run -- -t {{TICKET_KEY}} -c {{CODE_PATH}}`
2. Wait for completion
3. Analyze results:
   - Count passed/failed
   - Categorize failures
   - Suggest fixes

## Output format:
```
📊 Test Results for {{TICKET_KEY}}

**Summary:**
- Total: 12
- ✅ Passed: 10
- ❌ Failed: 2
- ⏭️ Skipped: 0
- Pass Rate: 83%

**Failed Tests:**
1. TC-003: Login with invalid email
   - Error: Selector not found '[data-testid="error-message"]'
   - Fix: Update selector or add to component

2. TC-007: Password reset flow
   - Error: Navigation timeout
   - Fix: Increase timeout or check route

**Recommendation:** [Fix code] or [Fix tests]
```
```

---

## Claude API Integration

### Create a Wrapper Script

**`scripts/claude-workflow.ts`:**
```typescript
import Anthropic from '@anthropic-ai/sdk';
import { execSync } from 'child_process';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

// Step 1: Read Ticket
async function readTicket(ticketKey: string) {
  const prompt = `Execute this command and summarize the Jira ticket:

Command: npm run dev generate -- -t ${ticketKey}

Provide:
1. Summary
2. Acceptance criteria (numbered)
3. Any Figma URLs

Format as a clear, structured summary.`;

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 2000,
    messages: [{ role: 'user', content: prompt }],
  });

  console.log('📋 TICKET ANALYSIS:\n');
  console.log(message.content[0].type === 'text' ? message.content[0].text : '');
}

// Step 2: Analyze Code
async function analyzeCode(codePath: string) {
  const output = execSync(`npm run dev analyze -- -c ${codePath}`, {
    encoding: 'utf-8',
  });

  const prompt = `Analyze this code analysis output and summarize:

${output}

Provide:
1. Detected frameworks
2. Code patterns
3. Test-friendly selectors found
4. Key files for testing`;

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 2000,
    messages: [{ role: 'user', content: prompt }],
  });

  console.log('\n💻 CODE ANALYSIS:\n');
  console.log(message.content[0].type === 'text' ? message.content[0].text : '');
}

// Step 3: Verify Coverage
async function verifyCoverage(ticketKey: string, testCases: string) {
  const prompt = `Compare these test cases against the acceptance criteria:

Ticket: ${ticketKey}
Test Cases: ${testCases}

Create a coverage matrix showing:
1. Which test cases cover each acceptance criterion
2. Any gaps in coverage
3. Recommendations for additional tests`;

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 2000,
    messages: [{ role: 'user', content: prompt }],
  });

  console.log('\n✅ COVERAGE ANALYSIS:\n');
  console.log(message.content[0].type === 'text' ? message.content[0].text : '');
}

// Step 4: Analyze Test Results
async function analyzeResults(resultsPath: string) {
  const results = require(resultsPath);

  const prompt = `Analyze these test results and provide insights:

${JSON.stringify(results, null, 2)}

Provide:
1. Summary statistics
2. Failed test analysis
3. Root cause suggestions
4. Fix recommendations`;

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 2000,
    messages: [{ role: 'user', content: prompt }],
  });

  console.log('\n📊 RESULTS ANALYSIS:\n');
  console.log(message.content[0].type === 'text' ? message.content[0].text : '');
}

// Main workflow
async function runWorkflow() {
  const ticketKey = process.argv[2];
  const codePath = process.argv[3];

  console.log(`🚀 Starting workflow for ${ticketKey}\n`);

  await readTicket(ticketKey);
  await analyzeCode(codePath);
  // Generate tests (existing command)
  execSync(`npm run dev generate -- -t ${ticketKey} -c ${codePath}`, {
    stdio: 'inherit',
  });
  // Add coverage verification, etc.
}

runWorkflow();
```

**Usage:**
```bash
npx tsx scripts/claude-workflow.ts TICKET-123 ./src/features/auth
```

---

## Workflow Templates

### Template 1: Full Automation with Verification

```bash
# Step 1: Read and understand
# Claude Comment: "Read Jira ticket AUTH-123 and summarize acceptance criteria"
npm run dev generate -- -t AUTH-123

# Step 2: Analyze implementation
# Claude Comment: "Analyze the login form implementation"
npm run dev analyze -- -c ./src/features/auth

# Step 3: Generate tests
# Claude Comment: "Generate test cases covering all acceptance criteria"
npm run dev generate -- -t AUTH-123 -c ./src/features/auth

# Step 4: Verify coverage
# Claude Comment: "Create a coverage matrix showing which tests cover which AC"
# (Manual review or use Claude API)

# Step 5: Run tests
# Claude Comment: "Run tests and analyze failures"
npm run dev run -- -t AUTH-123 -c ./src/features/auth

# Step 6: Report
# Claude Comment: "Post results to Jira and generate report"
# (Automatic via the run command)
```

### Template 2: Interactive Review

```bash
# 1. Generate test cases
npm run dev generate -- -t TICKET-123 -c ./src

# 2. Ask Claude to review
# Claude Comment: "Review the generated test cases in Google Sheets and tell me:
# - Are all acceptance criteria covered?
# - Are there any redundant tests?
# - What edge cases are missing?"

# 3. Regenerate if needed
# Claude Comment: "Add these additional test scenarios: [list]"

# 4. Run with verification
npm run dev run -- -t TICKET-123 -c ./src
```

### Template 3: Continuous Verification

```bash
# Create a verification loop
while true; do
  # Generate
  npm run dev generate -- -t $TICKET -c $CODE_PATH

  # Ask Claude: "Are all acceptance criteria covered?"
  # If yes: break
  # If no: "What's missing?" -> Add to ticket -> repeat
done
```

---

## Best Practices

### 1. Clear, Specific Prompts

**Good:**
```
Read Jira ticket AUTH-123 and list each acceptance criterion.
Then tell me which criterion needs more detail.
```

**Bad:**
```
Look at the ticket.
```

### 2. Sequential Steps

Always follow the order:
1. Read/Understand
2. Analyze
3. Generate
4. Verify
5. Execute
6. Report

### 3. Verification Points

Add Claude verification after:
- Test case generation
- Test execution
- Before posting to Jira

### 4. Context Preservation

Keep Claude informed:
```
Previous analysis found:
- React with TypeScript
- Uses data-testid selectors
- Form validation with react-hook-form

Now generate tests accordingly.
```

---

## Integration Examples

### Example 1: With Claude Code

```typescript
// In your project
// Comment with @claude to trigger

/**
 * @claude Read JIRA-123, analyze ./src/LoginForm.tsx,
 * generate tests, verify coverage, and report any gaps
 */
```

### Example 2: With Claude API

```javascript
// scripts/interactive-workflow.js
const readline = require('readline');

async function interactiveWorkflow() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  rl.question('Enter ticket key: ', async (ticket) => {
    // Step 1
    console.log('\n🤖 Reading ticket...');
    await claudeReadTicket(ticket);

    rl.question('\nContinue to code analysis? (y/n): ', async (answer) => {
      if (answer === 'y') {
        // Step 2
        console.log('\n🤖 Analyzing code...');
        await claudeAnalyzeCode('./src');

        // Continue workflow...
      }
    });
  });
}
```

---

## Troubleshooting

### Issue: Claude doesn't execute commands

**Solution:** Use Claude Code or provide explicit instructions:
```
Use the Bash tool to execute: npm run dev generate -- -t TICKET-123
```

### Issue: Lost context between steps

**Solution:** Summarize previous steps:
```
Summary so far:
- Ticket: AUTH-123 (Login functionality)
- Acceptance Criteria: 5 items
- Code: Uses React, data-testid selectors
- Generated: 8 test cases

Now verify coverage...
```

### Issue: Claude suggests wrong selectors

**Solution:** Always run code analysis first:
```
Before generating tests, analyze ./src to find actual selectors.
Do not assume or guess selector names.
```

---

## See Also

- [README.md](./README.md) - Main documentation
- [CODE_ANALYSIS.md](./CODE_ANALYSIS.md) - Code analysis guide
- [EXAMPLES.md](./EXAMPLES.md) - Usage examples
