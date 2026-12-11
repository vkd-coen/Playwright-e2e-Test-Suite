import AxeBuilder from '@axe-core/playwright';
import { type Page, type TestInfo } from '@playwright/test';
import { expect, test } from '../e2e/fixtures';
import { CUSTOMER, PASSWORD, PRODUCTS, USERS } from '../../test-data/users';
import { KNOWN_ISSUES, type PageName } from './known-issues';

/** Check against WCAG 2.0 and 2.1, levels A and AA (the usual legal/corporate target). */
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

/** Policy: serious/critical issues fail the build; moderate/minor are reported only. */
const BLOCKING_IMPACTS = ['serious', 'critical'];

/**
 * Scan the current page with axe-core, attach the results to the HTML report,
 * and return the blocking violations that are not in the known-issues baseline.
 */
async function scanPage(page: Page, pageName: PageName, testInfo: TestInfo): Promise<string[]> {
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();

  const summary =
    results.violations
      .map((v) => `[${(v.impact ?? 'unknown').toUpperCase()}] ${v.id} - ${v.help} (${v.nodes.length} element(s))\n    ${v.helpUrl}`)
      .join('\n') || 'No WCAG violations found.';

  await testInfo.attach(`${pageName} - summary`, { body: summary, contentType: 'text/plain' });
  await testInfo.attach(`${pageName} - axe results`, {
    body: JSON.stringify(results.violations, null, 2),
    contentType: 'application/json',
  });

  const accepted = KNOWN_ISSUES[pageName] ?? {};
  return results.violations
    .filter((v) => BLOCKING_IMPACTS.includes(v.impact ?? '') && !(v.id in accepted))
    .map((v) => `[${v.impact}] ${v.id}: ${v.help} (${v.nodes.length} element(s))`);
}

test.describe('Accessibility (WCAG 2.1 AA)', () => {
  test('login page', async ({ loginPage, page }, testInfo) => {
    await loginPage.goto();
    await expect(loginPage.loginButton).toBeVisible();

    const blocking = await scanPage(page, 'login', testInfo);
    expect(blocking, 'New serious/critical WCAG violations').toEqual([]);
  });

  test('login page with an error message', async ({ loginPage, page }, testInfo) => {
    await loginPage.goto();
    await loginPage.login(USERS.lockedOut, PASSWORD);
    await expect(loginPage.error).toBeVisible();

    const blocking = await scanPage(page, 'login-error', testInfo);
    expect(blocking, 'New serious/critical WCAG violations').toEqual([]);
  });

  test('inventory page', async ({ loggedIn, page }, testInfo) => {
    const blocking = await scanPage(page, 'inventory', testInfo);
    expect(blocking, 'New serious/critical WCAG violations').toEqual([]);
  });

  test('cart page', async ({ loggedIn, inventoryPage, cartPage, page }, testInfo) => {
    await inventoryPage.addToCart(PRODUCTS.backpack);
    await inventoryPage.openCart();
    await expect(cartPage.checkoutButton).toBeVisible();

    const blocking = await scanPage(page, 'cart', testInfo);
    expect(blocking, 'New serious/critical WCAG violations').toEqual([]);
  });

  test('checkout information and overview pages', async (
    { loggedIn, inventoryPage, cartPage, checkoutPage, page },
    testInfo,
  ) => {
    await inventoryPage.addToCart(PRODUCTS.backpack);
    await inventoryPage.openCart();
    await cartPage.checkout();
    await expect(checkoutPage.firstName).toBeVisible();
    const infoBlocking = await scanPage(page, 'checkout-information', testInfo);

    await checkoutPage.fillInformation(CUSTOMER);
    await expect(checkoutPage.finishButton).toBeVisible();
    const overviewBlocking = await scanPage(page, 'checkout-overview', testInfo);

    expect.soft(infoBlocking, 'Checkout information: new serious/critical violations').toEqual([]);
    expect.soft(overviewBlocking, 'Checkout overview: new serious/critical violations').toEqual([]);
  });

  /**
   * Sanity check of the checker itself: a page with known violations MUST be flagged.
   * If this ever passes with zero violations, the scanner is misconfigured
   * and every other "green" result above would be meaningless.
   */
  test('scanner detects known violations (control test)', async ({ page }) => {
    await page.setContent(`
      <html lang="en"><body>
        <main>
          <img src="logo.png">
          <input type="text">
        </main>
      </body></html>`);

    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    const ruleIds = results.violations.map((v) => v.id);

    expect(ruleIds).toContain('image-alt'); // image without alt text
    expect(ruleIds).toContain('label');     // input without a label
  });
});
