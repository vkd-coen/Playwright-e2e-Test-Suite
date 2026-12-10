import { test as base } from '@playwright/test';
import { pageFixtures, type PageFixtures } from '../../fixtures/pages';
import { PASSWORD, USERS } from '../../test-data/users';

type E2EFixtures = PageFixtures & {
  /** Starts the test already logged in as the standard user, on the inventory page. */
  loggedIn: void;
};

export const test = base.extend<E2EFixtures>({
  ...pageFixtures,
  loggedIn: async ({ loginPage, inventoryPage }, use) => {
    await loginPage.goto();
    await loginPage.login(USERS.standard, PASSWORD);
    await inventoryPage.title.waitFor();
    await use();
  },
});

export { expect } from '@playwright/test';
