import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import ShopkartCatalogPage from '../pages/ShopkartCatalogPage.js';

const catalogueNames = JSON.parse(
    await readFile(new URL('../test-data/catalogue-products.json', import.meta.url), 'utf8')
);

test('search displays the matching product', async ({ page }) => {
    const shopkart = new ShopkartCatalogPage(page);

    await shopkart.openShopkart();
    await shopkart.clearFilters();
    await shopkart.searchProduct('Laptop Stand');

    await expect(shopkart.productNames).toHaveText(['Laptop Stand']);

    await shopkart.clearSearch();
    const searchTerm = 'lApToP';
    const expectedNames = catalogueNames.filter(name =>
        name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    await shopkart.searchProduct(searchTerm);

    await expect(shopkart.productNames).toHaveCount(expectedNames.length);
    const actualNames = await shopkart.getProductNamesOnCurrentPage();
    expect(actualNames.sort()).toEqual([...expectedNames].sort());
});
