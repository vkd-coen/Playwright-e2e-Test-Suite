import { type Page } from '@playwright/test';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { InventoryPage } from '../pages/InventoryPage';
import { LoginPage } from '../pages/LoginPage';

export type PageFixtures = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
};

type Use<T> = (value: T) => Promise<void>;

/**
 * Fixtures create page objects for each test, so tests just ask for them:
 *   test('...', async ({ loginPage }) => { ... })
 * Shared by the regular E2E tests and the BDD step definitions.
 */
export const pageFixtures = {
  loginPage: async ({ page }: { page: Page }, use: Use<LoginPage>) => use(new LoginPage(page)),
  inventoryPage: async ({ page }: { page: Page }, use: Use<InventoryPage>) => use(new InventoryPage(page)),
  cartPage: async ({ page }: { page: Page }, use: Use<CartPage>) => use(new CartPage(page)),
  checkoutPage: async ({ page }: { page: Page }, use: Use<CheckoutPage>) => use(new CheckoutPage(page)),
};
