# Prompt: Read Jira Ticket

## Purpose
Read and analyze a Jira ticket to understand requirements and acceptance criteria.

## Prompt Template

```
Hi Claude,

Please read and analyze Jira ticket {{TICKET_KEY}}.

Execute this command:
npm run dev generate -- -t {{TICKET_KEY}}

After reading the ticket, provide a structured summary with:

## 📋 Ticket Summary
**Ticket:** {{TICKET_KEY}}
**Summary:** [one-line description]
**Type:** [Feature/Bug/Enhancement]
**Priority:** [High/Medium/Low]

## ✅ Acceptance Criteria
List each acceptance criterion as a numbered item:
1. [criterion 1]
2. [criterion 2]
...

## 🎨 Design Resources
- Figma URL: [URL or "None"]
- Mockups: [Yes/No]

## 📝 Important Notes
- [Any special requirements]
- [Dependencies]
- [Technical considerations]

## 🔍 Complexity Assessment
**Complexity:** [Simple/Medium/Complex]
**Reasoning:** [Why?]
**Estimated Test Cases:** [number]

## 🎯 Testing Focus Areas
Based on the acceptance criteria, these areas need testing:
1. [area 1]
2. [area 2]
...

Please provide this analysis so we can proceed with test generation.
```

## Example Usage

```
Hi Claude,

Please read and analyze Jira ticket AUTH-123.

Execute this command:
npm run dev generate -- -t AUTH-123

After reading the ticket, provide a structured summary with:
[... rest of template ...]
```

## What Claude Will Do

1. Execute the command to fetch the ticket
2. Extract key information:
   - Summary and description
   - Acceptance criteria
   - Any linked Figma designs
3. Analyze complexity
4. Identify testing focus areas
5. Provide structured output for next steps

## Next Steps

After this prompt, proceed to:
- [analyze-code.md](./02-analyze-code.md) - If you have implementation code
- [generate-tests.md](./03-generate-tests.md) - To create test cases

## Tips

### Include Figma URL if known
```
npm run dev generate -- -t AUTH-123 -f https://figma.com/file/abc123
```

### Ask for specific analysis
```
Also tell me:
- Which acceptance criteria are most critical?
- Are there any ambiguous requirements?
- What edge cases should we consider?
```

### Request comparison
```
Compare this ticket with similar ticket AUTH-100.
What's different in the requirements?
```
