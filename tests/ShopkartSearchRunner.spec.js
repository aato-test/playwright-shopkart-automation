import { test, expect } from '@playwright/test';
import ShopkartCatalogPage from '../pages/ShopkartCatalogPage.js';

test('search with no matches shows the empty-results message', async ({ page }) => {
    const shopkart = new ShopkartCatalogPage(page);

    await shopkart.openShopkart();
    await shopkart.searchProduct('no-such-shopkart-product-987654');

    await expect(shopkart.productNames).toHaveCount(0);
    await expect(shopkart.noResultsMessage).toBeVisible();
});
