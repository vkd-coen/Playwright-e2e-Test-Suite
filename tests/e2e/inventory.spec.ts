import { expect, test } from './fixtures';
import { PRODUCTS } from '../../test-data/users';

test.describe('Inventory and cart', () => {
  test('adding and removing products updates the cart badge', async ({ loggedIn, inventoryPage }) => {
    await inventoryPage.addToCart(PRODUCTS.backpack);
    await inventoryPage.addToCart(PRODUCTS.bikeLight);
    await expect(inventoryPage.cartBadge).toHaveText('2');

    await inventoryPage.removeFromCart(PRODUCTS.backpack);
    await expect(inventoryPage.cartBadge).toHaveText('1');

    await inventoryPage.removeFromCart(PRODUCTS.bikeLight);
    await expect(inventoryPage.cartBadge).toBeHidden();
  });

  test('sorting by price low to high orders the products correctly', async ({ loggedIn, inventoryPage }) => {
    await inventoryPage.sortBy('lohi');

    const prices = await inventoryPage.prices();
    const sorted = [...prices].sort((a, b) => a - b);
    expect(prices).toEqual(sorted);
  });

  test('sorting by name Z to A reverses alphabetical order', async ({ loggedIn, inventoryPage }) => {
    await inventoryPage.sortBy('za');

    const names = await inventoryPage.itemNames.allTextContents();
    const sorted = [...names].sort().reverse();
    expect(names).toEqual(sorted);
  });

  test('cart keeps the selected products', async ({ loggedIn, inventoryPage, cartPage }) => {
    await inventoryPage.addToCart(PRODUCTS.backpack);
    await inventoryPage.openCart();

    await expect(cartPage.itemNames).toHaveText([PRODUCTS.backpack]);
  });
});
