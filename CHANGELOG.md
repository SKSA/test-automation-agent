# Changelog

## Version 2.0.0 - Code Analysis Feature

### 🎉 Major New Feature: Code-Based Test Generation

The test automation agent can now analyze your actual code implementation to generate more accurate, context-aware tests!

### What's New

#### 1. Code Analyzer Module (`src/analyzers/codeAnalyzer.ts`)
- Scans and analyzes source code files
- Detects frameworks (React, Vue, Angular, Express, Django, etc.)
- Identifies patterns (hooks, API calls, routing, form handling)
- Extracts actual selectors (data-testid, aria-labels)
- Generates code context for AI test generation

#### 2. Enhanced Test Case Generator
- Now accepts code analysis as input
- Generates tests using actual implementation details
- Uses real selectors from your codebase
- Matches routing, navigation, and component patterns
- Creates implementation-specific test scenarios

#### 3. New CLI Commands

**Analyze Code**:
```bash
npm run dev analyze -- -c ./src/components
```

**Generate with Code Context**:
```bash
npm run dev generate -- -t TICKET-123 -c ./src
```

**Run with Code Analysis**:
```bash
npm run dev run -- -t TICKET-123 -c ./src
```

**Complete Workflow (Jira + Figma + Code)**:
```bash
npm run dev run -- -t TICKET-123 -f https://figma.com/file/abc -c ./src
```

#### 4. Supported Languages
- TypeScript (.ts, .tsx)
- JavaScript (.js, .jsx)
- Vue (.vue)
- Python (.py)
- Java (.java)
- C# (.cs)
- Ruby (.rb)
- Go (.go)
- PHP (.php)
- Swift (.swift)
- Kotlin (.kt)

### Benefits

✨ **More Accurate Tests**: Uses exact selectors from your code
🎯 **Implementation-Aware**: Tests actual behavior, not assumptions
🔧 **Lower Maintenance**: Re-analyze when code changes
⚡ **Faster Development**: No guessing at DOM structure
📊 **Better Coverage**: Tests match real implementation

### Example

**Before (without code analysis)**:
```typescript
// Guessed selectors
await page.fill('#email', 'test@example.com');
await page.click('button');
```

**After (with code analysis)**:
```typescript
// Actual selectors from your code
await page.fill('[data-testid="login-email-input"]', 'test@example.com');
await page.click('[data-testid="login-submit-button"]');
await page.waitForURL('/dashboard');  // Actual route from your code
```

### Documentation

New and updated documentation:
- **CODE_ANALYSIS.md** - Complete guide to code analysis feature
- **README.md** - Updated with code analysis examples
- **EXAMPLES.md** - New examples showcasing code-based test generation
- **SETUP.md** - No changes needed (existing setup works)

### Breaking Changes

None! The code analysis feature is completely optional. All existing commands continue to work without the `-c` flag.

### Migration Guide

No migration needed. To start using code analysis:

1. Add `-c <path>` to your existing commands:
   ```bash
   # Old command (still works)
   npm run dev run -- -t TICKET-123

   # New command (with code analysis)
   npm run dev run -- -t TICKET-123 -c ./src
   ```

2. That's it! The agent will now analyze your code and generate more accurate tests.

### Technical Details

**New Files**:
- `src/analyzers/codeAnalyzer.ts` - Code analysis engine
- `CODE_ANALYSIS.md` - Feature documentation
- `CHANGELOG.md` - This file

**Modified Files**:
- `src/generators/testCaseGenerator.ts` - Added code context support
- `src/runners/testRunner.ts` - Pass code context to test generation
- `src/index.ts` - Added `-c` flag and analyze command
- `README.md` - Updated features and usage examples
- `EXAMPLES.md` - Added code analysis examples

**New Dependencies**:
None! Uses only existing dependencies.

### Performance

- Analyzes up to 50 files by default (configurable with `--max-files`)
- Automatically excludes `node_modules`, `dist`, `.git`, etc.
- Prioritizes smaller files for better AI context
- Efficient file scanning and pattern detection

### Future Enhancements

Potential future improvements:
- Cache analysis results for faster repeated use
- Support for more languages and frameworks
- Custom pattern detection rules
- Integration with IDE extensions
- Real-time code analysis as you type

---

## Version 1.0.0 - Initial Release

### Features
- Jira integration for ticket management
- Figma integration for design analysis
- AI-powered test case generation with Claude
- Google Sheets for test case storage
- Playwright test automation
- HTML and JSON test reports
- Full CI/CD integration support
