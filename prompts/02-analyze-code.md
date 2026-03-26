# Prompt: Analyze Code Implementation

## Purpose
Analyze the actual code implementation to understand structure, patterns, and test selectors.

## Prompt Template

```
Hi Claude,

Please analyze the code implementation at {{CODE_PATH}}.

Execute this command:
npm run dev analyze -- -c {{CODE_PATH}}

After analyzing the code, provide:

## 💻 Code Analysis Report

### 📦 Detected Frameworks
List all frameworks and libraries found:
- [Framework 1] - [version if detected]
- [Framework 2]
...

### 🎨 Code Patterns
Identify patterns in the codebase:
- [ ] Functional Components
- [ ] React Hooks
- [ ] REST API Calls
- [ ] GraphQL
- [ ] Form Handling
- [ ] Client-side Routing
- [ ] Authentication
- [ ] State Management
- [ ] Test-friendly Selectors

### 🎯 Test Selectors Found
List all test-friendly selectors (CRITICAL for test generation):

**data-testid attributes:**
- `data-testid="{{selector-name}}"` - [purpose/location]
- ...

**aria-label attributes:**
- `aria-label="{{label}}"` - [purpose/location]
- ...

**Other identifiers:**
- Class names: [list]
- IDs: [list]

### 📁 File Structure
```
[show the directory tree]
```

### 🔑 Key Files for Testing
Priority files that should be tested:
1. **{{file-1.tsx}}**
   - Purpose: [what it does]
   - Components: [list]
   - Complexity: [Simple/Medium/Complex]

2. **{{file-2.tsx}}**
   - Purpose: [what it does]
   - Components: [list]
   - Complexity: [Simple/Medium/Complex]

### 📊 Testing Recommendations
Based on the code analysis:
1. [recommendation 1]
2. [recommendation 2]
3. [recommendation 3]

### ⚠️ Potential Issues
Things to watch out for:
- [issue 1]
- [issue 2]

Please provide this analysis so we can generate accurate tests.
```

## Example Usage

```
Hi Claude,

Please analyze the code implementation at ./src/features/auth.

Execute this command:
npm run dev analyze -- -c ./src/features/auth

After analyzing the code, provide:
[... rest of template ...]
```

## What Claude Will Do

1. Execute the analyze command
2. Scan all files in the path
3. Detect frameworks and libraries
4. Identify code patterns
5. Extract test selectors
6. Provide structured analysis

## Next Steps

After this prompt, proceed to:
- [generate-tests.md](./03-generate-tests.md) - Generate tests using this analysis

## Tips

### Limit file count for large codebases
```
npm run dev analyze -- -c ./src --max-files 30
```

### Analyze specific components
```
Please focus your analysis on:
- LoginForm.tsx
- PasswordResetForm.tsx
Only report selectors from these files.
```

### Request comparison
```
Compare the code structure with the Jira ticket requirements.
Are there any mismatches?
```

### Ask for recommendations
```
Also suggest:
- Which files are most critical to test?
- Are there missing test selectors?
- Should we add data-testid to any elements?
```
