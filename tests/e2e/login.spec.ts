import { expect, test } from './fixtures';
import { PASSWORD, USERS } from '../../test-data/users';

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('standard user can log in and sees the product list', async ({ loginPage, inventoryPage, page }) => {
    await loginPage.login(USERS.standard, PASSWORD);

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(inventoryPage.title).toHaveText('Products');
    await expect(inventoryPage.itemNames).toHaveCount(6);
  });

  test('locked-out user sees an error and stays on the login page', async ({ loginPage, page }) => {
    await loginPage.login(USERS.lockedOut, PASSWORD);

    await expect(loginPage.error).toContainText('locked out');
    await expect(page).not.toHaveURL(/inventory\.html/);
  });

  test('wrong password is rejected', async ({ loginPage }) => {
    await loginPage.login(USERS.standard, 'wrong_password');

    await expect(loginPage.error).toContainText('do not match');
  });

  test('empty username shows a validation error', async ({ loginPage }) => {
    await loginPage.login('', PASSWORD);

    await expect(loginPage.error).toContainText('Username is required');
  });
});
