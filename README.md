# Test Automation Agent 🤖

An intelligent test automation agent that reads acceptance criteria from Jira tickets, understands designs from Figma files, generates comprehensive test cases, automates them with Playwright, and tracks results in Google Sheets and Jira.

## 🤖 Use with Claude Prompts/Comments

This agent is designed to work **step-by-step with Claude** through interactive prompts:

```bash
# Interactive guided workflow
npm run workflow
```

Or use Claude directly:
```
Hi Claude, help me test AUTH-123:
1. Read the Jira ticket
2. Analyze ./src/features/auth
3. Generate and verify test coverage
4. Run tests and analyze results
```

📖 **See:** [QUICK_START_CLAUDE.md](./QUICK_START_CLAUDE.md) for complete guide
📝 **Prompts:** Pre-made templates in `prompts/` directory

## Features

- 📋 **Jira Integration**: Fetch tickets, extract acceptance criteria, post test results
- 🎨 **Figma Integration**: Parse design files, extract components and screens
- 💻 **Code Analysis**: Analyze actual implementation to generate context-aware tests
- 📊 **Google Sheets**: Store test cases and results in organized spreadsheets
- 🤖 **AI-Powered**: Uses Claude API to generate intelligent test cases
- 🎭 **Playwright Automation**: Auto-generate and execute browser tests
- 📈 **Rich Reporting**: HTML and JSON test reports with screenshots
- 🔄 **Full Workflow**: End-to-end automation from requirements to results

## Prerequisites

- Node.js 18+ and npm
- Jira account with API access
- Figma account with API access
- Google Cloud project with Sheets API enabled
- Anthropic API key for Claude

## Installation

1. **Clone or create the project directory**

```bash
cd test-automation-agent
```

2. **Install dependencies**

```bash
npm install
```

3. **Install Playwright browsers**

```bash
npx playwright install
```

## Configuration

### 1. Environment Variables

Copy `.env.example` to `.env` and fill in your credentials:

```bash
cp .env.example .env
```

Edit `.env`:

```env
# Jira Configuration
JIRA_HOST=https://your-domain.atlassian.net
JIRA_EMAIL=your-email@example.com
JIRA_API_TOKEN=your-jira-api-token

# Figma Configuration
FIGMA_ACCESS_TOKEN=your-figma-access-token

# Google Sheets Configuration
GOOGLE_SHEETS_SPREADSHEET_ID=your-spreadsheet-id
GOOGLE_APPLICATION_CREDENTIALS=./credentials.json

# Claude API Configuration
ANTHROPIC_API_KEY=your-anthropic-api-key

# Test Configuration
BASE_URL=http://localhost:3000
```

### 2. Getting API Credentials

#### Jira API Token
1. Go to https://id.atlassian.com/manage-profile/security/api-tokens
2. Click "Create API token"
3. Copy the token to `JIRA_API_TOKEN`

#### Figma Access Token
1. Go to Figma Settings → Account → Personal Access Tokens
2. Generate a new token
3. Copy the token to `FIGMA_ACCESS_TOKEN`

#### Google Sheets API
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable Google Sheets API
4. Create a Service Account
5. Download the credentials JSON file
6. Save it as `credentials.json` in the project root
7. Share your Google Spreadsheet with the service account email

#### Anthropic API Key
1. Sign up at https://console.anthropic.com/
2. Go to API Keys section
3. Create a new API key
4. Copy the key to `ANTHROPIC_API_KEY`

### 3. Google Sheets Setup

1. Create a new Google Spreadsheet
2. Copy the Spreadsheet ID from the URL:
   ```
   https://docs.google.com/spreadsheets/d/{SPREADSHEET_ID}/edit
   ```
3. Share the spreadsheet with the service account email (found in `credentials.json`)
4. Add the Spreadsheet ID to your `.env` file

## Usage

### Validate Configuration

```bash
npm run dev config
```

### Generate Test Cases Only

Generate test cases from a Jira ticket and save to Google Sheets:

```bash
npm run dev generate -- -t PROJ-123
```

With Figma URL:

```bash
npm run dev generate -- -t PROJ-123 -f https://figma.com/file/abc123
```

**With Code Analysis (Recommended)**: Analyze your actual implementation to generate more accurate tests:

```bash
npm run dev generate -- -t PROJ-123 -c ./src/components/LoginForm
```

Analyze entire codebase:

```bash
npm run dev generate -- -t PROJ-123 -c ./src
```

Skip Google Sheets upload:

```bash
npm run dev generate -- -t PROJ-123 --no-sheets
```

### Full Test Automation (Generate + Run)

Generate test cases and execute them with Playwright:

```bash
npm run dev run -- -t PROJ-123
```

With Figma URL:

```bash
npm run dev run -- -t PROJ-123 -f https://figma.com/file/abc123
```

**With Code Analysis (Recommended)**: Generate tests based on actual implementation:

```bash
npm run dev run -- -t PROJ-123 -c ./src/components/LoginForm
```

Complete workflow with all sources:

```bash
npm run dev run -- -t PROJ-123 -f https://figma.com/file/abc123 -c ./src
```

Skip posting results to Jira:

```bash
npm run dev run -- -t PROJ-123 --no-jira
```

Skip Google Sheets upload:

```bash
npm run dev run -- -t PROJ-123 --no-sheets
```

### Analyze Code Implementation

Analyze your codebase to understand structure, frameworks, and patterns:

```bash
npm run dev analyze -- -c ./src
```

Analyze a single file:

```bash
npm run dev analyze -- -c ./src/components/LoginForm.tsx
```

Limit number of files:

```bash
npm run dev analyze -- -c ./src --max-files 20
```

### Run Existing Tests

Run tests that are already in the `tests/` directory:

```bash
npm test
```

## Project Structure

```
test-automation-agent/
├── src/
│   ├── integrations/
│   │   ├── jira.ts          # Jira API integration
│   │   ├── figma.ts         # Figma API integration
│   │   └── sheets.ts        # Google Sheets integration
│   ├── analyzers/
│   │   └── codeAnalyzer.ts  # Code analysis and parsing
│   ├── generators/
│   │   └── testCaseGenerator.ts  # AI-powered test case generator
│   ├── runners/
│   │   └── testRunner.ts    # Playwright test execution
│   ├── reporters/
│   │   └── testReporter.ts  # Test result reporting
│   ├── types/
│   │   └── index.ts         # TypeScript type definitions
│   ├── utils/
│   │   └── logger.ts        # Logging utilities
│   ├── config.ts            # Configuration management
│   └── index.ts             # CLI entry point
├── tests/                   # Generated Playwright tests
├── test-results/            # Test execution results
│   ├── html/               # Playwright HTML reports
│   └── reports/            # Custom JSON/HTML reports
├── .env                     # Environment variables (create from .env.example)
├── .env.example            # Environment template
├── package.json
├── tsconfig.json
└── playwright.config.ts
```

## Workflow Example

1. **Developer creates a Jira ticket** with acceptance criteria and Figma design link

2. **QA runs the agent** with code analysis:
   ```bash
   npm run dev run -- -t PROJ-123 -c ./src -f https://figma.com/file/abc123
   ```

3. **Agent workflow**:
   - Fetches Jira ticket and acceptance criteria
   - Fetches Figma design components and screens
   - **Analyzes actual code implementation** (frameworks, patterns, selectors)
   - Uses Claude AI to generate comprehensive test cases **based on real code**
   - Saves test cases to Google Sheets
   - Generates Playwright test files **with accurate selectors**
   - Executes tests with screenshots/videos
   - Generates HTML and JSON reports
   - Posts results back to Jira ticket
   - Updates Google Sheets with test results

4. **Team reviews**:
   - Test cases in Google Sheets
   - Test results in Jira comments
   - Detailed HTML reports with screenshots

## Test Case Generation

The AI generates test cases covering:

- ✅ **Happy Path**: Normal user flows
- ⚠️ **Edge Cases**: Boundary conditions
- ❌ **Error Handling**: Invalid inputs and error states
- 🎨 **UI/UX**: Visual validations from Figma designs
- 💻 **Implementation-Specific**: Tests based on actual code structure
- ♿ **Accessibility**: WCAG compliance checks

### Code Analysis Benefits

When you provide code path (`-c`), the agent:

- ✨ Detects frameworks (React, Vue, Angular, Express, etc.)
- 🎯 Identifies patterns (hooks, API calls, form handling, routing)
- 🔍 Finds actual selectors (`data-testid`, `aria-label`, class names)
- 📦 Understands component structure and organization
- 🎪 Generates tests that match your implementation
- ⚡ Reduces test maintenance by using correct selectors from the start

## Generated Test Case Format

```typescript
{
  "id": "TC-PROJ-123-001",
  "title": "User can successfully submit registration form",
  "description": "Validates the complete user registration flow",
  "steps": [
    {
      "action": "Navigate to registration page",
      "expected": "Form is displayed with all required fields"
    },
    {
      "action": "Fill in email field",
      "data": "test@example.com"
    },
    {
      "action": "Click submit button",
      "expected": "Success message is displayed"
    }
  ],
  "expectedResult": "User account is created and confirmation email sent",
  "priority": "High",
  "tags": ["registration", "authentication", "smoke-test"]
}
```

## Reports

### HTML Report
- Visual dashboard with pass/fail statistics
- Detailed test results with error messages
- Easy to share with stakeholders

### JSON Report
- Machine-readable format
- Can be processed by CI/CD tools
- Includes all test metadata

### Google Sheets
- Test Cases sheet: All generated test cases
- Test Results sheet: Historical test execution data
- Easy collaboration and tracking

### Jira Comments
- Automated comment on the ticket
- Pass/fail summary
- Failed test details
- Timestamp of execution

## Troubleshooting

### "Configuration errors"
- Verify all required environment variables are set in `.env`
- Run `npm run dev config` to validate

### "Failed to fetch Jira ticket"
- Check `JIRA_HOST` format (should be `https://your-domain.atlassian.net`)
- Verify API token is valid
- Ensure the ticket key exists and you have access

### "Failed to fetch Figma file"
- Verify Figma access token is valid
- Check if you have view access to the file
- Ensure the Figma URL is correct

### "Google Sheets API error"
- Verify `credentials.json` exists and is valid
- Check if the spreadsheet is shared with the service account email
- Ensure Google Sheets API is enabled in your Google Cloud project

### Playwright tests failing
- Check `BASE_URL` in `.env` points to your application
- Ensure the application is running
- Review generated test files in `tests/` directory

## Advanced Configuration

### Custom Playwright Config

Edit `playwright.config.ts` to customize:
- Browser settings
- Viewport sizes
- Timeout values
- Retry logic
- Screenshot/video settings

### Test Base URL

Set the application URL to test:

```env
BASE_URL=http://localhost:3000
```

For production testing:

```env
BASE_URL=https://your-app.com
```

## CI/CD Integration

### GitHub Actions Example

```yaml
name: Test Automation

on:
  issues:
    types: [labeled]

jobs:
  automate-tests:
    runs-on: ubuntu-latest
    if: contains(github.event.issue.labels.*.name, 'automate-tests')

    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'

      - name: Install dependencies
        run: npm install

      - name: Install Playwright
        run: npx playwright install --with-deps

      - name: Run test automation
        env:
          JIRA_HOST: ${{ secrets.JIRA_HOST }}
          JIRA_EMAIL: ${{ secrets.JIRA_EMAIL }}
          JIRA_API_TOKEN: ${{ secrets.JIRA_API_TOKEN }}
          FIGMA_ACCESS_TOKEN: ${{ secrets.FIGMA_ACCESS_TOKEN }}
          ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
          GOOGLE_SHEETS_SPREADSHEET_ID: ${{ secrets.GOOGLE_SHEETS_SPREADSHEET_ID }}
        run: |
          npm run dev run -- -t ${{ github.event.issue.title }}
```

## Contributing

Feel free to submit issues and enhancement requests!

## License

MIT
