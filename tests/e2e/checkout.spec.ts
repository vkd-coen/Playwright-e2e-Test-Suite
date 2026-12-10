import { expect, test } from './fixtures';
import { CUSTOMER, PRODUCTS } from '../../test-data/users';

test.describe('Checkout', () => {
  test.beforeEach(async ({ loggedIn, inventoryPage, cartPage }) => {
    await inventoryPage.addToCart(PRODUCTS.backpack);
    await inventoryPage.openCart();
    await cartPage.checkout();
  });

  test('customer can complete an order end to end', async ({ checkoutPage, page }) => {
    await checkoutPage.fillInformation(CUSTOMER);
    await expect(checkoutPage.subtotal).toContainText('$29.99');

    await checkoutPage.finish();

    await expect(page).toHaveURL(/checkout-complete\.html/);
    await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
  });

  test('postal code is required', async ({ checkoutPage }) => {
    await checkoutPage.fillInformation({ ...CUSTOMER, postalCode: '' });

    await expect(checkoutPage.error).toContainText('Postal Code is required');
  });
});
