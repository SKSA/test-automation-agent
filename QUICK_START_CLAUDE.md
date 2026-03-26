# Quick Start: Using with Claude

## Overview

This test automation agent is designed to work seamlessly with Claude through **step-by-step prompts**. Each operation (read ticket, analyze code, generate tests, etc.) can be a separate Claude interaction.

## 🚀 Three Ways to Use with Claude

### 1. Interactive Workflow Script (Easiest)

Run the guided workflow that prompts you at each step:

```bash
npm run workflow
```

This will:
- Ask for ticket key, code path, Figma URL
- Execute commands one at a time
- Show Claude prompts for analysis at each step
- Pause for your review between steps

**Perfect for:** First-time users, learning the workflow

---

### 2. Copy-Paste Prompts (Most Flexible)

Use pre-made prompt templates from the `prompts/` directory:

**Step 1:** Copy a prompt template
```bash
cat prompts/01-read-ticket.md
```

**Step 2:** Replace placeholders
```
{{TICKET_KEY}} → AUTH-123
{{CODE_PATH}} → ./src/features/auth
```

**Step 3:** Paste into Claude Code or Claude API

**Step 4:** Claude executes and provides analysis

**Perfect for:** Experienced users, custom workflows

---

### 3. One-Shot Complete Workflow (Fastest)

Use the complete workflow prompt for end-to-end automation:

```
Hi Claude,

Execute complete test automation for AUTH-123:

Code: ./src/features/auth
Figma: https://figma.com/file/abc123

Use: npm run dev run -- -t AUTH-123 -c ./src/features/auth

Then provide:
1. Coverage analysis
2. Test results summary
3. Issues found
4. Recommendations
5. Ready for release? (Yes/No)
```

**Perfect for:** Quick testing, CI/CD integration

---

## 📋 Common Workflows

### Workflow A: New Feature Testing

```
Hi Claude, help me test this new login feature:

Step 1: Read Jira ticket AUTH-123
npm run dev generate -- -t AUTH-123

Summarize the acceptance criteria.

Step 2: Analyze the implementation
npm run dev analyze -- -c ./src/features/auth/LoginForm.tsx

What test selectors exist?

Step 3: Generate and verify tests
npm run dev generate -- -t AUTH-123 -c ./src/features/auth

Create a coverage matrix showing which tests cover which AC.
Are there any gaps?

Step 4: Run tests and analyze
npm run dev run -- -t AUTH-123 -c ./src/features/auth

What's the pass rate? Any issues?
```

### Workflow B: Bug Fix Verification

```
Hi Claude,

We fixed bug BUG-456 (Login fails with special characters in email).

1. Read the bug description
2. Analyze the fix at ./src/auth/validation.ts
3. Generate regression tests
4. Run tests to verify the fix works

Use the test automation agent commands.
Confirm if the bug is actually fixed.
```

### Workflow C: Coverage Gap Analysis

```
Hi Claude,

Ticket FEAT-789 has 10 acceptance criteria.

1. Read the ticket: npm run dev generate -- -t FEAT-789
2. Check existing test cases (in Google Sheets)
3. Create coverage matrix
4. Identify which ACs have no test coverage
5. Suggest test cases for the gaps

Provide the coverage matrix in table format.
```

### Workflow D: Code-First Testing

```
Hi Claude,

I have an existing component that needs tests:
./src/components/UserProfile.tsx

1. Analyze the component
2. Identify what should be tested
3. Create test case outlines
4. Generate Playwright tests

Then show me the tests so I can review before running.
```

---

## 🎯 Prompt Templates by Step

### Read Ticket
```
Read Jira ticket {{TICKET_KEY}} and list:
1. Summary
2. Acceptance criteria (numbered)
3. Figma URL if any
4. Testing focus areas

Use: npm run dev generate -- -t {{TICKET_KEY}}
```

### Analyze Code
```
Analyze code at {{CODE_PATH}} and tell me:
1. What frameworks are used?
2. What test selectors exist (data-testid)?
3. Which files are most important to test?

Use: npm run dev analyze -- -c {{CODE_PATH}}
```

### Generate Tests
```
Generate test cases for {{TICKET_KEY}} using code at {{CODE_PATH}}.

Use: npm run dev generate -- -t {{TICKET_KEY}} -c {{CODE_PATH}}

Then list all generated tests with priorities.
```

### Verify Coverage
```
Create a coverage matrix:
- Which test cases cover which acceptance criteria?
- Any gaps in coverage?
- Overall assessment: Ready/Not Ready?
```

### Run Tests
```
Run tests for {{TICKET_KEY}}.

Use: npm run dev run -- -t {{TICKET_KEY}} -c {{CODE_PATH}}

Analyze results:
- Pass/fail summary
- Root cause of failures
- Fix recommendations
```

---

## 💡 Pro Tips

### 1. Be Specific
❌ "Test this"
✅ "Read AUTH-123, analyze ./src/LoginForm.tsx, generate tests"

### 2. Ask for Structured Output
```
Provide results as a table:
| Test ID | Status | AC Covered |
|---------|--------|------------|
| TC-001  | ✅ Pass | AC #1, #2  |
```

### 3. Request Verification at Key Points
```
After generating tests, pause and show me:
- Coverage matrix
- Any gaps
- Wait for my confirmation before running
```

### 4. Provide Context
```
This is a critical feature for MVP launch.
We need 100% coverage and all tests must pass.
The form uses react-hook-form with Zod validation.
```

### 5. Ask for Recommendations
```
Also suggest:
- Additional edge cases to test
- Improvements to test structure
- Security concerns to validate
```

---

## 🔧 Integration Examples

### With Claude Code (IDE)

```typescript
// In your code editor, add a comment:

/**
 * @claude
 * Read AUTH-123, analyze this file, generate tests,
 * verify all acceptance criteria are covered
 */

export function LoginForm() {
  // ... your code
}
```

### With Claude API

```typescript
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic();

const message = await anthropic.messages.create({
  model: 'claude-sonnet-4-6',
  max_tokens: 2000,
  messages: [{
    role: 'user',
    content: `
      Read Jira ticket AUTH-123 and analyze ./src/LoginForm.tsx
      Generate test cases and verify coverage.

      Use these commands:
      npm run dev generate -- -t AUTH-123 -c ./src/LoginForm.tsx

      Provide: 1) Coverage matrix 2) Any gaps 3) Recommendations
    `
  }]
});
```

### With CI/CD

```yaml
# .github/workflows/test-automation.yml
- name: Generate and run tests with Claude
  env:
    ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
  run: |
    # Use Claude API to analyze and generate tests
    npm run dev run -- -t ${{ github.event.issue.title }} -c ./src
```

---

## 📚 Available Resources

### Prompt Templates (`prompts/` directory)
- `01-read-ticket.md` - Read and analyze Jira ticket
- `02-analyze-code.md` - Analyze code implementation
- `04-verify-coverage.md` - Verify test coverage
- `07-complete-workflow.md` - Full end-to-end workflow

### Documentation
- `CLAUDE_WORKFLOWS.md` - Complete guide to Claude integration
- `CODE_ANALYSIS.md` - Code analysis feature guide
- `EXAMPLES.md` - Real-world usage examples

### Scripts
- `npm run workflow` - Interactive guided workflow
- `scripts/interactive-workflow.js` - Node.js workflow script

---

## 🎬 Getting Started

**Option 1: Try the interactive workflow**
```bash
npm run workflow
```

**Option 2: Use a prompt template**
```bash
# View available prompts
ls prompts/

# Read a prompt
cat prompts/01-read-ticket.md

# Copy and use with Claude
```

**Option 3: One-line quick start**
```
Hi Claude,
Test AUTH-123 using code at ./src/features/auth
Show me coverage and results
```

---

## ❓ Troubleshooting

### Claude doesn't execute commands
**Solution:** Use Claude Code or be explicit:
```
Execute this using the Bash tool:
npm run dev generate -- -t AUTH-123
```

### Lost context between steps
**Solution:** Summarize:
```
Previous steps:
- Ticket: AUTH-123 (Login feature)
- Code: ./src/auth (React + TypeScript)
- Generated: 8 test cases

Now verify coverage...
```

### Wrong selectors generated
**Solution:** Always analyze code first:
```
Before generating tests:
1. Analyze ./src to find actual selectors
2. Do NOT guess selector names
3. Use only data-testid and aria-label from the code
```

---

## 🚀 Next Steps

1. **Try the interactive workflow**
   ```bash
   npm run workflow
   ```

2. **Experiment with prompts**
   - Start with simple commands
   - Add verification steps
   - Build your own workflow

3. **Integrate with your tools**
   - Add to IDE
   - Create CI/CD pipelines
   - Automate recurring tasks

4. **Share with your team**
   - Document your workflows
   - Create team-specific prompts
   - Build reusable templates

---

## 📞 Need Help?

- 📖 Full documentation: [CLAUDE_WORKFLOWS.md](./CLAUDE_WORKFLOWS.md)
- 💡 Examples: [EXAMPLES.md](./EXAMPLES.md)
- 🔧 Setup guide: [SETUP.md](./SETUP.md)
- 📝 Main README: [README.md](./README.md)

Happy testing! 🎉
