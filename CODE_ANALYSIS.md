# Code Analysis Feature

## Overview

The code analysis feature allows the test automation agent to read and understand your actual code implementation when generating test cases. This results in more accurate, maintainable tests that use real selectors, components, and patterns from your codebase.

## Why Use Code Analysis?

### Without Code Analysis
```typescript
// Generic test with guessed selectors
test('User can login', async ({ page }) => {
  await page.fill('#email', 'test@example.com');  // Might not exist
  await page.fill('#password', 'password123');
  await page.click('button[type="submit"]');  // Multiple buttons might match
});
```

### With Code Analysis
```typescript
// Accurate test based on actual implementation
test('User can login', async ({ page }) => {
  await page.fill('[data-testid="login-email"]', 'test@example.com');
  await page.fill('[data-testid="login-password"]', 'password123');
  await page.click('[data-testid="login-submit-button"]');

  // Uses actual routing from your code
  await page.waitForURL('/dashboard');
  await expect(page.locator('[data-testid="user-greeting"]')).toBeVisible();
});
```

## What Gets Analyzed

### 1. File Structure
- Directory organization
- Module boundaries
- Component hierarchy

### 2. Frameworks & Libraries
- Frontend: React, Vue, Angular, Svelte
- Backend: Express, FastAPI, Django, Flask, Spring Boot
- Testing: Playwright, Cypress, Jest, Pytest
- State Management: Redux, Zustand, Pinia

### 3. Code Patterns
- Component types (functional, class)
- React Hooks usage
- API patterns (REST, GraphQL)
- Form handling libraries
- Client-side routing
- Authentication flows
- Test-friendly selectors (data-testid, aria-labels)

### 4. Implementation Details
- Actual selector attributes
- Component names
- Function signatures
- Routing paths
- API endpoints
- State management patterns

## Usage Examples

### Example 1: Single Component Analysis

**Your Code** (`src/components/LoginForm.tsx`):
```typescript
export function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <form onSubmit={handleSubmit}>
      <input
        data-testid="login-email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        data-testid="login-password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <button data-testid="login-submit-button" type="submit">
        Login
      </button>
    </form>
  );
}
```

**Command**:
```bash
npm run dev generate -- -t AUTH-123 -c ./src/components/LoginForm.tsx
```

**Generated Test Case**:
The AI will generate test steps using `data-testid="login-email"`, `data-testid="login-password"`, and `data-testid="login-submit-button"` because it analyzed the actual component.

### Example 2: Full Feature Directory

**Directory Structure**:
```
src/features/shopping-cart/
├── components/
│   ├── CartItem.tsx
│   ├── CartSummary.tsx
│   └── EmptyCart.tsx
├── hooks/
│   └── useCart.ts
├── api/
│   └── cartApi.ts
└── CartPage.tsx
```

**Command**:
```bash
npm run dev run -- -t SHOP-456 -c ./src/features/shopping-cart
```

**What Gets Analyzed**:
- All components with their props and selectors
- Custom hooks like `useCart`
- API patterns in `cartApi.ts`
- Integration between components
- State management approach

**Result**: Tests that match your exact implementation, including:
- Component-specific selectors
- Custom hook behavior
- API call patterns
- State updates

### Example 3: Analyze Before Running

**Step 1: Analyze codebase first**
```bash
npm run dev analyze -- -c ./src/features/checkout
```

Output:
```
📊 Code Analysis Results:

Codebase Analysis:
- Total Files: 12
- Languages: TypeScript React, TypeScript
- Average File Size: 1842 bytes
- Frameworks: React, React Router, Axios
- Patterns: Functional Components, React Hooks, REST API Calls, Form Handling, Test-friendly Selectors

📁 File Structure:
├── components/
│   ├── CheckoutForm.tsx
│   ├── PaymentMethod.tsx
│   ├── ShippingAddress.tsx
│   └── OrderSummary.tsx
├── hooks/
│   ├── useCheckout.ts
│   └── usePayment.ts
├── api/
│   └── checkoutApi.ts
└── CheckoutPage.tsx
```

**Step 2: Generate tests based on analysis**
```bash
npm run dev run -- -t CHECKOUT-789 -c ./src/features/checkout
```

## Supported Languages

- TypeScript (`.ts`, `.tsx`)
- JavaScript (`.js`, `.jsx`)
- Vue (`.vue`)
- Python (`.py`)
- Java (`.java`)
- C# (`.cs`)
- Ruby (`.rb`)
- Go (`.go`)
- PHP (`.php`)
- Swift (`.swift`)
- Kotlin (`.kt`)

## Configuration Options

### Limit Files Analyzed
```bash
npm run dev analyze -- -c ./src --max-files 20
```

### Exclude Patterns
The analyzer automatically excludes:
- `node_modules/`
- `dist/`, `build/`
- `.git/`
- `coverage/`
- `__pycache__/`
- `venv/`, `.venv/`

## Best Practices

### 1. Use Test-Friendly Selectors

**Good**:
```tsx
<button data-testid="submit-button">Submit</button>
<input aria-label="Email address" />
```

**Better**:
```tsx
<button data-testid="checkout-submit-button">Submit</button>
<input data-testid="user-email-input" aria-label="Email address" />
```

The analyzer will detect these patterns and the AI will use them in generated tests.

### 2. Organize Code by Feature

```
src/
├── features/
│   ├── auth/
│   ├── profile/
│   ├── shopping-cart/
│   └── checkout/
```

Run analysis per feature:
```bash
npm run dev run -- -t TICKET-123 -c ./src/features/checkout
```

### 3. Keep Components Focused

Smaller, focused files are easier to analyze and generate better test cases:

```
# Instead of one massive file
src/UserDashboard.tsx  (3000 lines)

# Break it down
src/dashboard/
├── DashboardLayout.tsx
├── UserProfile.tsx
├── ActivityFeed.tsx
└── QuickActions.tsx
```

### 4. Document Complex Logic

Add comments for complex patterns:

```typescript
/**
 * Handles multi-step form submission with validation
 * Step 1: Personal info
 * Step 2: Payment details
 * Step 3: Confirmation
 */
export function CheckoutWizard() {
  // ... implementation
}
```

The analyzer includes file content, so comments help the AI understand context.

## Advanced Usage

### Combine All Sources

Get the most accurate tests by combining:
1. Jira acceptance criteria
2. Figma design
3. Code implementation

```bash
npm run dev run -- \
  -t FEATURE-123 \
  -f https://figma.com/file/abc123/Feature-Design \
  -c ./src/features/feature-name
```

This provides:
- **Jira**: What should be tested (requirements)
- **Figma**: How it should look (UI/UX)
- **Code**: How it actually works (implementation)

Result: Comprehensive, accurate tests that validate all aspects.

### Integration with CI/CD

Store analysis results for faster test generation:

```yaml
# .github/workflows/test-automation.yml
- name: Analyze codebase
  run: npm run dev analyze -- -c ./src > code-analysis.txt

- name: Generate tests
  run: npm run dev generate -- -t ${{ github.event.issue.title }} -c ./src
```

## Troubleshooting

### "Code path does not exist"
- Verify the path is correct
- Use absolute paths or relative from project root
- Check file/directory permissions

### "Failed to read file"
- Large binary files might cause issues
- Ensure files are text-based source code
- Check file encoding (UTF-8 recommended)

### "No patterns detected"
- Code might use uncommon patterns
- Try analyzing a larger directory
- Ensure code includes actual implementation, not just types/interfaces

### Tests use wrong selectors
- Ensure your code has `data-testid` or `aria-label` attributes
- Analyze the specific component file, not the entire codebase
- Update your code to include test-friendly selectors

## Performance Tips

### 1. Analyze Specific Files
```bash
# Instead of entire codebase
npm run dev run -- -t TICKET-1 -c ./src

# Analyze just what you need
npm run dev run -- -t TICKET-1 -c ./src/features/login
```

### 2. Limit File Count
```bash
npm run dev analyze -- -c ./src --max-files 30
```

### 3. Focus on Implementation Files
Exclude test files and type definitions:
```bash
npm run dev run -- -t TICKET-1 -c ./src/components  # Not ./src/__tests__
```

## Examples by Framework

### React
```bash
npm run dev run -- -t REACT-1 -c ./src/components/UserProfile
```
Detects: Hooks, component patterns, state management, prop types

### Vue
```bash
npm run dev run -- -t VUE-1 -c ./src/views/Dashboard
```
Detects: Composition API, Options API, Pinia stores, router

### Angular
```bash
npm run dev run -- -t NG-1 -c ./src/app/features/auth
```
Detects: Components, services, dependency injection, RxJS patterns

### Express API
```bash
npm run dev run -- -t API-1 -c ./src/routes/users.js
```
Detects: Route handlers, middleware, request/response patterns

### Django/Flask
```bash
npm run dev run -- -t PY-1 -c ./app/views/user.py
```
Detects: View functions, URL patterns, model usage, serializers

## Feedback and Improvements

The code analyzer continuously improves. If you notice:
- Missing framework detection
- Incorrect pattern identification
- Better selectors in your code not being used

Please provide feedback through GitHub issues!

## See Also

- [README.md](./README.md) - Main documentation
- [EXAMPLES.md](./EXAMPLES.md) - Usage examples
- [SETUP.md](./SETUP.md) - Setup guide
