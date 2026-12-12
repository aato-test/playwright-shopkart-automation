import { test, expect } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ShopkartCatalogPage from '../pages/ShopkartCatalogPage.js';

const catalogueFile = resolve(dirname(fileURLToPath(import.meta.url)), '../test-data/catalogue-products.json');

test('collect all Shopkart catalogue product names into JSON', async ({ page }) => {
    test.setTimeout(90000);

    const catalogue = new ShopkartCatalogPage(page);
    await catalogue.openShopkart();
    await expect(catalogue.productNames.first()).toBeVisible({ timeout: 30000 });
    await catalogue.clearFilters();
    await expect(page.getByText('Showing 8 of 44 products')).toBeVisible();

    const allNames = [];
    while (true) {
        const currentPage = await catalogue.getCurrentPageNumber();
        const pageNames = await catalogue.getProductNamesOnCurrentPage();
        expect(pageNames.length, `Expected product cards on catalog page ${currentPage}`).toBeGreaterThan(0);
        allNames.push(...pageNames);

        if (!(await catalogue.hasNextPage())) break;

        await catalogue.goToNextPage();
        await expect(catalogue.currentPageButton).toHaveText(String(currentPage + 1));
    }

    expect(allNames).toHaveLength(44);
    expect(new Set(allNames).size).toBe(44);

    await mkdir(dirname(catalogueFile), { recursive: true });
    await writeFile(catalogueFile, `${JSON.stringify(allNames, null, 2)}\n`, 'utf8');
});
