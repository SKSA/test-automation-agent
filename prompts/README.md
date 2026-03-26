# Claude Prompt Templates

This directory contains ready-to-use prompt templates for each step of the test automation workflow.

## How to Use

1. Copy the prompt from the appropriate file
2. Replace placeholders like `{{TICKET_KEY}}` with your values
3. Paste into Claude Code or Claude API
4. Claude will execute the commands and provide analysis

## Available Prompts

### 1. [read-ticket.md](./read-ticket.md)
Read and analyze a Jira ticket, extract acceptance criteria

### 2. [analyze-code.md](./analyze-code.md)
Analyze code implementation and find test selectors

### 3. [generate-tests.md](./generate-tests.md)
Generate test cases from requirements and code

### 4. [verify-coverage.md](./verify-coverage.md)
Verify that all acceptance criteria are covered by tests

### 5. [run-tests.md](./run-tests.md)
Execute tests and analyze results

### 6. [analyze-failures.md](./analyze-failures.md)
Analyze test failures and suggest fixes

### 7. [complete-workflow.md](./complete-workflow.md)
Run the entire workflow from start to finish

## Quick Start

**Example: Complete workflow for a ticket**

```
Hi Claude,

I need help testing the login feature in Jira ticket AUTH-123.

The implementation is in ./src/features/auth/LoginForm.tsx

Please:
1. Read the Jira ticket and summarize acceptance criteria
2. Analyze the code implementation
3. Generate test cases
4. Verify all acceptance criteria are covered
5. Run the tests
6. Analyze results and provide recommendations

Use the test automation agent commands when needed.
```

## Workflow Order

Recommended order for best results:

1. **read-ticket.md** - Understand requirements
2. **analyze-code.md** - Understand implementation
3. **generate-tests.md** - Create test cases
4. **verify-coverage.md** - Check coverage
5. **run-tests.md** - Execute tests
6. **analyze-failures.md** - Fix issues

## Tips

### Be Specific
```
❌ "Test this"
✅ "Read Jira ticket AUTH-123, analyze ./src/LoginForm.tsx, generate tests"
```

### Provide Context
```
✅ "This is a React component using react-hook-form for validation.
    The form has data-testid attributes for testing."
```

### Ask for Verification
```
✅ "After generating tests, create a coverage matrix showing which tests
    cover each acceptance criterion."
```

### Request Structured Output
```
✅ "Provide results in a table format with columns:
    AC Number | Description | Test Cases | Status"
```

## Examples by Use Case

### Use Case 1: New Feature Testing
```
I need to test a new shopping cart feature (SHOP-123).

Please:
1. Read SHOP-123 and list acceptance criteria
2. Analyze ./src/features/cart
3. Generate comprehensive test cases
4. Show me which tests cover which AC
```

### Use Case 2: Bug Fix Verification
```
We fixed bug BUG-456 in the login flow.

Please:
1. Read the bug description
2. Analyze the fixed code at ./src/auth/Login.tsx
3. Generate regression tests
4. Run tests to verify the fix
```

### Use Case 3: Refactoring Safety
```
We're refactoring the payment form (./src/features/payment).

Before refactoring:
1. Analyze current implementation
2. Generate tests for current behavior
3. Run tests (should all pass)

After refactoring, we'll run the same tests to ensure no regression.
```

### Use Case 4: Coverage Gap Analysis
```
We have Jira ticket FEAT-789 with 8 acceptance criteria.

Please:
1. Read the ticket
2. Check Google Sheets for existing test cases
3. Create a coverage matrix
4. Identify which ACs are not covered
5. Suggest test cases for gaps
```

## Advanced Patterns

### Pattern 1: Iterative Test Generation

```
Generate tests for AUTH-123.

After generation:
- Review tests
- If gaps exist, tell me what's missing
- I'll add notes to the ticket
- Regenerate with the additional context
```

### Pattern 2: Multi-Component Testing

```
Test the entire checkout flow (CHECKOUT-456):

Components to analyze:
1. ./src/features/cart/CartPage.tsx
2. ./src/features/checkout/ShippingForm.tsx
3. ./src/features/checkout/PaymentForm.tsx
4. ./src/features/checkout/ConfirmationPage.tsx

Generate end-to-end tests covering all components.
```

### Pattern 3: Comparison Testing

```
We have two implementations:
1. Old: ./src/features/auth/LoginV1.tsx
2. New: ./src/features/auth/LoginV2.tsx

Please:
1. Analyze both implementations
2. Generate tests for both
3. Compare:
   - What's different?
   - Do both pass the same tests?
   - Any new functionality in V2?
```

## Troubleshooting Prompts

### When Tests Fail

```
Tests for AUTH-123 are failing.

Results: ./test-results/reports/test-report-[timestamp].html

Please analyze:
1. What are the failure patterns?
2. Are failures due to:
   - Incorrect selectors?
   - Timing issues?
   - Missing elements?
   - Actual bugs?
3. For each failure, suggest a fix
```

### When Coverage is Low

```
Only 60% of acceptance criteria are covered by tests.

Jira: AUTH-123
Test cases: [paste from Google Sheets]

Please:
1. Identify which ACs are not covered
2. Why weren't they covered? (too complex, missing in prompt, etc.)
3. Generate additional test cases for gaps
```

### When Selectors are Wrong

```
Tests are failing because selectors don't match the code.

Component: ./src/features/auth/LoginForm.tsx

Please:
1. Re-analyze the component
2. List all data-testid attributes
3. Regenerate tests with correct selectors
```

## Integration with Tools

### With Claude Code

```
// In your IDE, comment:

/**
 * @claude
 * Read AUTH-123, analyze ./src/LoginForm.tsx,
 * generate tests, verify coverage
 */
```

### With GitHub Copilot Chat

```
@claude Read Jira ticket AUTH-123 and generate tests for ./src/LoginForm.tsx
```

### With IDE Prompts

```
Select code → Right-click → "Ask Claude" →
"Generate test cases for this component using our test automation agent"
```

## See Also

- [CLAUDE_WORKFLOWS.md](../CLAUDE_WORKFLOWS.md) - Complete workflow guide
- [EXAMPLES.md](../EXAMPLES.md) - Usage examples
- [CODE_ANALYSIS.md](../CODE_ANALYSIS.md) - Code analysis feature
