# Prompt: Verify Test Coverage

## Purpose
Verify that all acceptance criteria are adequately covered by generated test cases.

## Prompt Template

```
Hi Claude,

I need you to verify test coverage for {{TICKET_KEY}}.

## Context
**Jira Ticket:** {{TICKET_KEY}}
**Acceptance Criteria:** [from previous read-ticket step]
**Generated Test Cases:** [list or link to Google Sheets]

## Task
Create a comprehensive coverage analysis:

### ✅ Coverage Matrix

| AC # | Acceptance Criterion | Test Cases | Status | Notes |
|------|---------------------|------------|--------|-------|
| 1 | [criterion] | TC-001, TC-003 | ✅ Covered | [notes] |
| 2 | [criterion] | TC-002 | ✅ Covered | [notes] |
| 3 | [criterion] | - | ❌ Missing | [why not covered] |

### 📊 Coverage Summary
- Total Acceptance Criteria: [number]
- Fully Covered: [number] ([percentage]%)
- Partially Covered: [number]
- Not Covered: [number]
- **Overall Status:** [Pass/Needs Work]

### ❌ Coverage Gaps
List any acceptance criteria that are NOT covered:

1. **AC #[number]: [criterion]**
   - Why not covered: [reason]
   - Suggested test: [test case idea]
   - Priority: [High/Medium/Low]

2. **AC #[number]: [criterion]**
   - Why not covered: [reason]
   - Suggested test: [test case idea]
   - Priority: [High/Medium/Low]

### 🔄 Redundant Tests
Identify any duplicate or redundant test cases:
- TC-[number] and TC-[number] test the same thing

### 🎯 Edge Cases Analysis
Are these important edge cases covered?
- [ ] Empty/null inputs
- [ ] Maximum length inputs
- [ ] Invalid format inputs
- [ ] Concurrent operations
- [ ] Network failures
- [ ] Authentication errors

### 💡 Recommendations
1. [recommendation 1]
2. [recommendation 2]
3. [recommendation 3]

### 🚦 Final Assessment
**Ready for Test Execution?** [Yes/No]
**Reasoning:** [explain why]

Please provide this coverage analysis.
```

## Example Usage

```
Hi Claude,

I need you to verify test coverage for AUTH-123.

## Context
**Jira Ticket:** AUTH-123
**Acceptance Criteria:**
1. User can enter email and password
2. User can submit login form
3. Valid credentials redirect to dashboard
4. Invalid credentials show error message
5. Password field is masked

**Generated Test Cases:**
- TC-001: Login with valid credentials
- TC-002: Login with invalid email
- TC-003: Login with invalid password
- TC-004: Password field masking
- TC-005: Submit button disabled when empty

[... rest of template ...]
```

## What Claude Will Do

1. Map each test case to acceptance criteria
2. Identify gaps in coverage
3. Flag redundant tests
4. Suggest additional test cases
5. Assess readiness for execution

## Next Steps

### If Coverage is Complete ✅
Proceed to:
- [run-tests.md](./05-run-tests.md) - Execute the tests

### If Gaps Exist ❌
Options:
1. **Generate additional tests**
   ```
   Generate test cases for the missing acceptance criteria:
   - AC #3: [criterion]
   - AC #7: [criterion]
   ```

2. **Update ticket**
   ```
   Add these scenarios to the Jira ticket as additional ACs:
   - [scenario 1]
   - [scenario 2]
   Then regenerate tests.
   ```

3. **Manual test creation**
   ```
   These scenarios are too complex for automation.
   Create manual test cases in Google Sheets.
   ```

## Tips

### Request detailed mapping
```
For each test case, show:
- Which AC(s) it covers
- What specific scenarios it tests
- What it doesn't test
```

### Ask for priority ranking
```
If we can only fix 3 gaps, which are most critical?
Rank by business impact.
```

### Visual representation
```
Create a visual coverage chart:
✅✅✅❌✅✅❌✅
AC1 AC2 AC3 AC4 AC5 AC6 AC7 AC8
```

### Compare with similar features
```
Compare coverage with the shopping cart feature tests (SHOP-205).
Are we missing any patterns they covered?
```
