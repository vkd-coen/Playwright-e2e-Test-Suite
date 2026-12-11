# Playwright E2E Test Suite

![Playwright Tests](https://github.com/vkd-coen/playwright-e2e-test-suite/actions/workflows/playwright.yml/badge.svg)

Test automation framework in **Playwright + TypeScript** covering a demo e-commerce web app and a REST API:

- **End-to-end tests** for login, cart, sorting and checkout
- **Cross-browser**: Chromium, Firefox and WebKit (Safari engine)
- **Mobile**: Pixel 7 and iPhone 14 device emulation
- **BDD**: business-readable scenarios in **Gherkin** (Cucumber syntax) via `playwright-bdd`
- **API tests**: REST endpoints tested with Playwright's `request` API
- **Accessibility**: automated WCAG 2.1 AA scans with **axe-core**, with a triaged known-issues baseline
- **CI/CD**: every push runs the full suite in **GitHub Actions** and publishes the HTML report

Applications under test are public practice targets: [Sauce Demo](https://www.saucedemo.com) (web) and [JSONPlaceholder](https://jsonplaceholder.typicode.com) (API).

## Design

| Concept | Where |
|---|---|
| **Page Object Model**: locators and actions for each page live in one class, so a UI change is fixed in one place | `pages/` |
| **Fixtures**: page objects and a logged-in state are injected into tests | `fixtures/`, `tests/e2e/fixtures.ts` |
| **Test data** kept separate from test logic | `test-data/` |
| **Stable locators**: `data-test` attributes via `getByTestId` | `playwright.config.ts` |
| **Data-driven BDD**: one `Scenario Outline` covers every required checkout field | `features/checkout.feature` |
| **Debuggability**: trace on retry, screenshot and video on failure | `playwright.config.ts` |

```
pages/            LoginPage, InventoryPage, CartPage, CheckoutPage
fixtures/         shared page-object fixtures
test-data/        users, customer, product names
tests/e2e/        login, inventory/cart, checkout specs
tests/api/        REST API specs
tests/a11y/       axe-core WCAG scans + known-issues baseline
features/         Gherkin feature + step definitions
.github/workflows CI pipeline
```

## Coverage

| Area | Tests | Types |
|---|---|---|
| Login | valid login, locked-out user, wrong password, empty username | functional, negative |
| Inventory & cart | add/remove updates badge, price sort, name sort, cart contents | functional, regression |
| Checkout | full purchase, postal code required | end-to-end, validation |
| BDD | purchase, 3 required-field examples, cart count | acceptance |
| API | list schema, get by id, 404, query filter, POST 201 | API, contract |
| Accessibility | login, login error, inventory, cart, checkout info + overview, scanner control test | WCAG 2.1 A/AA |

10 E2E tests × 5 browser/device projects + 5 BDD scenarios + 5 API tests + 6 accessibility tests = **66 test runs**.

## Run locally

```bash
npm ci
npx playwright install
npm test                 # everything
npm run test:e2e         # desktop browsers
npm run test:mobile      # mobile emulation
npm run test:bdd         # Gherkin scenarios
npm run test:api         # API only
npm run test:a11y        # accessibility (WCAG) only
npm run report           # open the HTML report
npx playwright test --ui # interactive UI mode
```

## Accessibility testing approach

- Each key page and state (including the error state) is scanned against **WCAG 2.0/2.1 levels A and AA**.
- **Policy:** `serious` and `critical` violations fail the build; `moderate` and `minor` ones are reported in the HTML report (summary + full JSON attached to each test).
- **Baseline:** violations that were reviewed and accepted are listed with a justification in `tests/a11y/known-issues.ts`. Any *new* violation fails, so regressions are caught.
- **Control test:** a page with deliberate violations must be flagged, which proves the scanner itself works.
- **Limits:** automated tools catch only part of WCAG issues. Keyboard navigation, focus order and screen-reader experience (e.g. JAWS, NVDA) still need manual testing.
