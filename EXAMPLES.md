# Usage Examples

## Example 1: Code-Based Test Generation (Recommended)

### Jira Ticket: AUTH-100
**Summary**: Implement user login with email and password

**Acceptance Criteria**:
- User can enter email and password
- Form validates email format
- Login button submits credentials
- Success redirects to dashboard
- Error shows appropriate message

### Your Code (`src/components/LoginForm.tsx`):
```typescript
export function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await authApi.login({ email, password });
      navigate('/dashboard');
    } catch (error) {
      showToast('Invalid credentials', 'error');
    }
  };

  return (
    <form onSubmit={handleSubmit} data-testid="login-form">
      <input
        data-testid="login-email-input"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
        required
      />
      <input
        data-testid="login-password-input"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
        required
      />
      <button
        data-testid="login-submit-button"
        type="submit"
        disabled={!email || !password}
      >
        Login
      </button>
    </form>
  );
}
```

### Command with Code Analysis:
```bash
npm run dev run -- -t AUTH-100 -c ./src/components/LoginForm.tsx
```

### What Happens:
1. ✅ Analyzes `LoginForm.tsx` to find:
   - `data-testid="login-email-input"`
   - `data-testid="login-password-input"`
   - `data-testid="login-submit-button"`
   - Form submission handler
   - Navigation to `/dashboard` on success
   - Error toast display

2. 🤖 AI generates test cases using **actual selectors from your code**:

### Generated Playwright Test:
```typescript
test('User can successfully login with valid credentials', async ({ page }) => {
  await page.goto('/login');

  // Uses actual data-testid from your code
  await page.fill('[data-testid="login-email-input"]', 'test@example.com');
  await page.fill('[data-testid="login-password-input"]', 'password123');

  // Verifies button state from your implementation
  await expect(page.locator('[data-testid="login-submit-button"]')).toBeEnabled();

  await page.click('[data-testid="login-submit-button"]');

  // Checks navigation from your code
  await page.waitForURL('/dashboard');
});

test('Login button is disabled when fields are empty', async ({ page }) => {
  await page.goto('/login');

  // Tests actual disabled state from your code
  await expect(page.locator('[data-testid="login-submit-button"]')).toBeDisabled();

  await page.fill('[data-testid="login-email-input"]', 'test@example.com');
  await expect(page.locator('[data-testid="login-submit-button"]')).toBeDisabled();

  await page.fill('[data-testid="login-password-input"]', 'password');
  await expect(page.locator('[data-testid="login-submit-button"]')).toBeEnabled();
});

test('Shows error toast on invalid credentials', async ({ page }) => {
  await page.goto('/login');

  await page.fill('[data-testid="login-email-input"]', 'invalid@example.com');
  await page.fill('[data-testid="login-password-input"]', 'wrongpassword');
  await page.click('[data-testid="login-submit-button"]');

  // Verifies error handling from your code
  await expect(page.locator('.toast-error')).toContainText('Invalid credentials');
});
```

### Benefits:
- ✨ Uses **exact selectors** from your code
- 🎯 Tests **actual behavior** (navigation, error handling)
- 🔧 **Lower maintenance** - if selectors change, re-analyze
- ⚡ **Faster test writing** - no guessing at DOM structure
- 📊 More **accurate coverage** based on implementation

---

## Example 2: Simple Feature Testing (Without Code)

### Jira Ticket: USER-101
**Summary**: Add user login functionality

**Acceptance Criteria**:
- User can enter email and password
- User can click login button
- Valid credentials show success message
- Invalid credentials show error message
- Password field should be masked

### Command:
```bash
npm run dev generate -- -t USER-101
```

### Generated Test Cases:
1. ✅ **User can successfully login with valid credentials** (High)
2. ❌ **User sees error with invalid email** (High)
3. ❌ **User sees error with invalid password** (High)
4. 🔒 **Password field is masked** (Medium)
5. ⚠️ **Login button is disabled when fields are empty** (Medium)
6. ⚠️ **Email validation shows format error** (Low)

---

## Example 3: Complete Workflow (Jira + Figma + Code)

### Jira Ticket: CART-300
**Summary**: Implement shopping cart with product management

**Acceptance Criteria**:
- Users can add products to cart
- Cart displays item count badge
- Users can update quantities
- Users can remove items
- Cart shows total price
- Empty cart shows placeholder

**Figma URL**: https://figma.com/file/xyz789/Shopping-Cart-Design

### Your Code Structure:
```
src/features/cart/
├── components/
│   ├── CartItem.tsx       (with data-testid attributes)
│   ├── CartBadge.tsx
│   └── EmptyCart.tsx
├── hooks/
│   └── useCart.ts
└── CartPage.tsx
```

### Command (All Three Sources):
```bash
npm run dev run -- \
  -t CART-300 \
  -f https://figma.com/file/xyz789/Shopping-Cart-Design \
  -c ./src/features/cart
```

### What Gets Analyzed:

**From Jira**: Requirements and acceptance criteria
- What needs to be tested
- Business logic to validate
- User flows to cover

**From Figma**: Design and UI specifications
- Visual appearance
- Component layout
- Responsive behavior
- UI states (empty, loading, error)

**From Code**: Actual implementation details
- Real selectors: `data-testid="cart-item-quantity"`
- Component structure
- State management patterns
- API endpoints and hooks

### Result:
Generates **15 comprehensive test cases** that:
1. ✅ Cover all acceptance criteria (from Jira)
2. 🎨 Validate UI matches design (from Figma)
3. 💻 Use exact implementation details (from Code)

Example generated test:
```typescript
test('User can update product quantity in cart', async ({ page }) => {
  // Setup: Add item to cart
  await page.goto('/products');
  await page.click('[data-testid="add-to-cart-product-1"]');

  // Navigate to cart (from your routing)
  await page.click('[data-testid="cart-badge"]');
  await page.waitForURL('/cart');

  // Verify initial quantity (from your component)
  await expect(page.locator('[data-testid="cart-item-quantity"]').first())
    .toHaveValue('1');

  // Update quantity (using your actual input selector)
  await page.fill('[data-testid="cart-item-quantity"]', '3');
  await page.click('[data-testid="update-quantity-button"]');

  // Verify total price updated (from Figma design + your calculation logic)
  await expect(page.locator('[data-testid="cart-total"]'))
    .toContainText('$89.97');  // 3 × $29.99

  // Verify cart badge updated (from your state management)
  await expect(page.locator('[data-testid="cart-badge-count"]'))
    .toHaveText('3');
});
```

This test is accurate because:
- Uses real `data-testid` attributes from your code
- Tests actual routing (`/cart`) from your implementation
- Validates price calculation from your business logic
- Checks UI elements that exist in Figma design

---

## Example 4: E-commerce Feature with Figma Design

### Jira Ticket: SHOP-205
**Summary**: Implement shopping cart functionality

**Acceptance Criteria**:
- Users can add products to cart
- Cart icon shows item count
- Users can view cart summary
- Users can update quantities
- Users can remove items
- Cart persists across sessions

**Figma URL**: https://figma.com/file/abc123/Shopping-Cart

### Command:
```bash
npm run dev run -- -t SHOP-205 -f https://figma.com/file/abc123/Shopping-Cart
```

### What Happens:
1. Fetches Jira ticket with acceptance criteria
2. Fetches Figma design with cart UI components
3. AI generates 12 comprehensive test cases including:
   - Functional tests (add/remove/update)
   - UI validation tests (matches Figma design)
   - Edge cases (max quantity, empty cart)
   - Accessibility tests (keyboard navigation, screen readers)
4. Generates Playwright test files
5. Executes all tests
6. Creates HTML report with screenshots
7. Posts results to Jira
8. Updates Google Sheets

### Sample Generated Test:
```typescript
test('Add product to cart and verify count badge', async ({ page }) => {
  await page.goto('/products');

  // Verify cart is initially empty
  await expect(page.locator('[data-testid="cart-count"]')).toHaveText('0');

  // Add product to cart
  await page.locator('[data-testid="add-to-cart-btn"]').first().click();

  // Verify cart count updated
  await expect(page.locator('[data-testid="cart-count"]')).toHaveText('1');

  // Verify success message
  await expect(page.locator('.toast-success')).toBeVisible();
});
```

---

## Example 5: Form Validation Testing

### Jira Ticket: FORM-303
**Summary**: Add contact form with validation

**Acceptance Criteria**:
- Required fields: name, email, message
- Email must be valid format
- Message minimum 10 characters
- Show error messages inline
- Disable submit until form is valid
- Show success message after submission

### Command:
```bash
npm run dev run -- -t FORM-303
```

### Generated Test Cases:
1. ✅ **Submit form with valid data** (High)
2. ❌ **Show error when name is empty** (High)
3. ❌ **Show error for invalid email format** (High)
4. ❌ **Show error when message is too short** (High)
5. 🔘 **Submit button disabled when form invalid** (Medium)
6. ✉️ **Email field accepts valid formats** (Medium)
7. 📝 **Character counter for message field** (Low)
8. ♿ **Keyboard navigation works correctly** (Medium)

---

## Example 6: Mobile Responsive Testing

### Jira Ticket: MOBILE-404
**Summary**: Make dashboard mobile responsive

**Figma URL**: https://figma.com/file/def456/Mobile-Dashboard

### Command:
```bash
npm run dev run -- -t MOBILE-404 -f https://figma.com/file/def456/Mobile-Dashboard
```

### Generated Tests Include:
- Desktop viewport tests (1920x1080)
- Tablet viewport tests (768x1024)
- Mobile viewport tests (375x667)
- Touch interaction tests
- Hamburger menu tests
- Swipe gesture tests

---

## Example 7: CI/CD Integration

### GitHub Actions Workflow

```yaml
name: Auto Test on Ticket Label

on:
  issues:
    types: [labeled]

jobs:
  run-tests:
    if: github.event.label.name == 'ready-for-testing'
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v3

      - name: Setup Node
        uses: actions/setup-node@v3
        with:
          node-version: '18'

      - name: Install dependencies
        run: |
          npm install
          npx playwright install --with-deps

      - name: Run test automation
        env:
          JIRA_HOST: ${{ secrets.JIRA_HOST }}
          JIRA_EMAIL: ${{ secrets.JIRA_EMAIL }}
          JIRA_API_TOKEN: ${{ secrets.JIRA_API_TOKEN }}
          FIGMA_ACCESS_TOKEN: ${{ secrets.FIGMA_ACCESS_TOKEN }}
          ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
          GOOGLE_SHEETS_SPREADSHEET_ID: ${{ secrets.GOOGLE_SHEETS_SPREADSHEET_ID }}
        run: |
          echo '${{ secrets.GOOGLE_CREDENTIALS }}' > credentials.json
          npm run dev run -- -t ${{ github.event.issue.title }}

      - name: Upload test results
        if: always()
        uses: actions/upload-artifact@v3
        with:
          name: test-results
          path: test-results/
```

**Usage**: Label any Jira ticket issue with `ready-for-testing` to trigger automated test generation and execution.

---

## Example 8: API + UI Testing

### Jira Ticket: API-505
**Summary**: User profile update functionality

**Acceptance Criteria**:
- User can update profile information
- API validates required fields
- UI shows loading state
- Success/error messages displayed
- Profile data persists after page reload

### Generated Tests:
```typescript
// API Test
test('API: Update user profile', async ({ request }) => {
  const response = await request.put('/api/user/profile', {
    data: {
      name: 'John Doe',
      email: 'john@example.com',
    },
  });

  expect(response.status()).toBe(200);
  const data = await response.json();
  expect(data.name).toBe('John Doe');
});

// UI Test
test('UI: Update profile shows success message', async ({ page }) => {
  await page.goto('/profile/edit');

  await page.fill('[name="name"]', 'John Doe');
  await page.fill('[name="email"]', 'john@example.com');

  await page.click('button[type="submit"]');

  // Verify loading state
  await expect(page.locator('.loading-spinner')).toBeVisible();

  // Verify success message
  await expect(page.locator('.success-message')).toBeVisible();
  await expect(page.locator('.success-message')).toContainText('Profile updated');
});
```

---

## Example 9: Accessibility Testing

### Jira Ticket: A11Y-606
**Summary**: Ensure checkout flow is accessible

**Generated Accessibility Tests**:
1. ♿ **All interactive elements are keyboard accessible**
2. 🔊 **Screen reader announces form errors**
3. 🎯 **Focus indicators are visible**
4. 📏 **Text has sufficient color contrast**
5. 🏷️ **All images have alt text**
6. 📝 **Form inputs have proper labels**

```typescript
test('Keyboard navigation through checkout form', async ({ page }) => {
  await page.goto('/checkout');

  // Tab through form fields
  await page.keyboard.press('Tab');
  await expect(page.locator('[name="name"]')).toBeFocused();

  await page.keyboard.press('Tab');
  await expect(page.locator('[name="email"]')).toBeFocused();

  await page.keyboard.press('Tab');
  await expect(page.locator('[name="address"]')).toBeFocused();

  // Submit with Enter key
  await page.keyboard.press('Enter');
  await expect(page.locator('.success')).toBeVisible();
});
```

---

## Best Practices

### 1. Writing Good Acceptance Criteria

✅ **Good**:
```
- User can click the "Add to Cart" button
- Cart count badge updates immediately
- Success toast notification appears
- Product is added to cart API
```

❌ **Bad**:
```
- Shopping cart should work
- User can buy things
```

### 2. Figma Design Tips

- Use clear, descriptive layer names
- Group related components
- Add descriptions to key components
- Use consistent naming conventions

### 3. Test Case Review

After generation:
1. Review test cases in Google Sheets
2. Adjust priorities if needed
3. Add additional edge cases manually if required
4. Run tests: `npm run dev run -- -t TICKET-KEY`

### 4. Continuous Improvement

- Review failed tests and update Figma/Jira
- Refine acceptance criteria based on test gaps
- Keep test data realistic
- Update BASE_URL for different environments

---

## Troubleshooting Examples

### Tests timing out?

Update `playwright.config.ts`:
```typescript
use: {
  timeout: 60000, // Increase to 60s
}
```

### Need to test authenticated flows?

Create a setup script:
```typescript
// tests/auth.setup.ts
import { test as setup } from '@playwright/test';

setup('authenticate', async ({ page }) => {
  await page.goto('/login');
  await page.fill('[name="email"]', 'test@example.com');
  await page.fill('[name="password"]', 'password123');
  await page.click('button[type="submit"]');
  await page.waitForURL('/dashboard');

  // Save authentication state
  await page.context().storageState({ path: 'auth.json' });
});
```

Then use in tests:
```typescript
test.use({ storageState: 'auth.json' });
```

### Testing against staging environment?

```bash
BASE_URL=https://staging.yourapp.com npm run dev run -- -t TICKET-KEY
```

Or update `.env`:
```env
BASE_URL=https://staging.yourapp.com
```

---

## Next Steps

1. Start with a simple ticket: `npm run dev generate -- -t YOUR-TICKET`
2. Review generated test cases
3. Run full automation: `npm run dev run -- -t YOUR-TICKET`
4. Check Google Sheets and Jira for results
5. Review HTML report
6. Iterate and improve!

For more details, see [README.md](./README.md) and [SETUP.md](./SETUP.md).
