# Prompt: Complete End-to-End Workflow

## Purpose
Execute the entire test automation workflow from start to finish with Claude's guidance.

## Full Workflow Prompt

```
Hi Claude,

I need your help with complete test automation for Jira ticket {{TICKET_KEY}}.

## 🎯 Project Context
**Ticket:** {{TICKET_KEY}}
**Code Path:** {{CODE_PATH}}
**Figma URL:** {{FIGMA_URL}} (optional)
**Application URL:** {{APP_URL}}

## 📋 Workflow Steps

Please guide me through each step and provide analysis after each command:

### Step 1: Read & Understand Requirements
Execute:
```bash
npm run dev generate -- -t {{TICKET_KEY}}
```

Then provide:
- Summary of the ticket
- List of acceptance criteria (numbered)
- Complexity assessment
- Testing focus areas

---

### Step 2: Analyze Implementation
Execute:
```bash
npm run dev analyze -- -c {{CODE_PATH}}
```

Then provide:
- Detected frameworks
- Test selectors found (data-testid, aria-label)
- Code patterns identified
- Key files for testing

---

### Step 3: Generate Test Cases
Execute:
```bash
npm run dev generate -- -t {{TICKET_KEY}} -c {{CODE_PATH}}
```

Then provide:
- List of generated test cases
- Priority breakdown (High/Medium/Low)
- Quick summary of what's covered

---

### Step 4: Verify Coverage
Create a coverage matrix showing:
- Which test cases cover which acceptance criteria
- Any gaps in coverage
- Recommendations for additional tests
- Overall assessment (Ready/Not Ready)

---

### Step 5: Run Tests
Execute:
```bash
npm run dev run -- -t {{TICKET_KEY}} -c {{CODE_PATH}}
```

Then provide:
- Pass/fail summary
- Failed test analysis
- Root cause suggestions
- Fix recommendations

---

### Step 6: Final Report
Provide a stakeholder-ready summary:

## 📊 Test Automation Summary - {{TICKET_KEY}}

### ✅ Acceptance Criteria Coverage
- [AC 1]: ✅ Covered by TC-001, TC-002
- [AC 2]: ✅ Covered by TC-003
- ...

### 🧪 Test Execution Results
- **Total Tests:** [number]
- **Passed:** [number] ([percentage]%)
- **Failed:** [number]
- **Status:** [Ready/Not Ready for Release]

### ❌ Issues Found
1. [issue description] - Priority: [High/Med/Low]
2. [issue description] - Priority: [High/Med/Low]

### 📈 Recommendations
1. [recommendation 1]
2. [recommendation 2]

### 🔗 Artifacts
- HTML Report: ./test-results/reports/[file]
- Google Sheets: [link]
- Jira: [link to ticket with results]

---

## 🚀 Execution Plan

Please execute steps 1-6 above, pausing after each step for my confirmation before proceeding to the next step.

After each command execution:
1. Analyze the output
2. Provide the requested information
3. Ask if I'm ready to proceed

Let's start with Step 1.
```

## Example Usage

```
Hi Claude,

I need your help with complete test automation for Jira ticket AUTH-123.

## 🎯 Project Context
**Ticket:** AUTH-123
**Code Path:** ./src/features/auth
**Figma URL:** https://figma.com/file/abc123/Login-Screen
**Application URL:** http://localhost:3000

## 📋 Workflow Steps

Please guide me through each step and provide analysis after each command:
[... rest of template ...]
```

## Alternative: Non-Interactive Version

For automated execution without pauses:

```
Hi Claude,

Execute the complete test automation workflow for {{TICKET_KEY}}:

```bash
# Step 1: Read ticket
npm run dev generate -- -t {{TICKET_KEY}}

# Step 2: Analyze code
npm run dev analyze -- -c {{CODE_PATH}}

# Step 3: Generate & run tests
npm run dev run -- -t {{TICKET_KEY}} -c {{CODE_PATH}}
```

After all steps complete, provide:

1. **Coverage Analysis**
   - AC coverage matrix
   - Gaps identified

2. **Test Results**
   - Pass/fail summary
   - Failed test root causes
   - Fix recommendations

3. **Final Assessment**
   - Ready for release? (Yes/No)
   - Critical issues to address
   - Next steps

Please execute and provide the full analysis.
```

## What Claude Will Do

1. Execute each command sequentially
2. Analyze outputs at each step
3. Provide structured feedback
4. Identify issues and gaps
5. Make recommendations
6. Generate final report

## Success Criteria

✅ **Workflow succeeds when:**
- All acceptance criteria have test coverage
- Tests execute without errors
- Pass rate is >= 80%
- No critical bugs found
- Documentation is complete

❌ **Workflow needs attention when:**
- Coverage gaps exist
- Tests fail due to bugs
- Selectors are incorrect
- Requirements are ambiguous

## Customization Options

### Add specific checks
```
Also verify:
- Accessibility compliance (WCAG AA)
- Mobile responsiveness
- Performance (page load < 3s)
- Security (no XSS vulnerabilities)
```

### Include additional sources
```
Additionally analyze:
- API documentation: [link]
- Previous test results: [link]
- Similar feature: [ticket]
```

### Set quality gates
```
Quality Gates:
- Minimum 95% AC coverage
- All High priority tests must pass
- No blocker/critical bugs
- All test selectors match code
```

### Request specific format
```
Provide results in:
- [ ] Markdown table
- [ ] JSON format
- [ ] Jira-formatted comment
- [ ] Slack message format
```

## Post-Workflow Actions

After completion, use results for:

### 1. Update Jira
```
Post this summary to Jira ticket {{TICKET_KEY}} as a comment.
```

### 2. Create Documentation
```
Generate a test plan document from these results.
```

### 3. Update Team
```
Draft a Slack message summarizing the test results for the team.
```

### 4. Plan Fixes
```
Create a prioritized list of issues to fix:
1. [issue] - Impact: High, Effort: Low
2. [issue] - Impact: High, Effort: Medium
...
```

## Troubleshooting

### If workflow stalls
```
Resume from step [number]:
- Skip to step 3 (already have AC and code analysis)
- Continue with test generation
```

### If tests fail
```
Before proceeding:
1. Analyze failures
2. Determine if it's a test issue or code bug
3. Fix the issues
4. Re-run from step 5
```

### If coverage is low
```
Generate additional tests for:
- AC #[number]
- AC #[number]
Then re-verify coverage.
```

## Tips for Best Results

1. **Provide complete context upfront**
   - Ticket key
   - Code path
   - Figma URL
   - App URL

2. **Use descriptive ticket keys**
   - ✅ AUTH-123
   - ❌ Ticket 123

3. **Specify code paths accurately**
   - ✅ ./src/features/auth
   - ❌ ./src (too broad)

4. **Set expectations**
   ```
   This is a critical feature for the MVP release.
   We need 100% coverage and all tests passing.
   ```

5. **Request continuous updates**
   ```
   Keep me updated after each step with:
   - What was done
   - What was found
   - What's next
   ```
