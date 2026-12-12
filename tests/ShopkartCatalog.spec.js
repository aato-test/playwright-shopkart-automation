import { test, expect } from '@playwright/test';
import ShopkartCatalogPage from '../pages/ShopkartCatalogPage.js';

async function openCleanCatalog(page) {
    const shopkart = new ShopkartCatalogPage(page);
    await shopkart.openShopkart();
    await expect(shopkart.productNames.first()).toBeVisible();
    await shopkart.clearFilters();
    return shopkart;
}

test('home page displays its default catalog state', async ({ page }) => {
    const shopkart = await openCleanCatalog(page);

    await expect(shopkart.resultCount).toHaveText('Showing 8 of 44 products');
    await expect(shopkart.productNames).toHaveCount(8);
    await expect(shopkart.priceValue).toHaveText('60000');
    expect(await shopkart.getCurrentPageNumber()).toBe(1);
});

test('category filter shows products from that category only', async ({ page }) => {
    const shopkart = await openCleanCatalog(page);
    await shopkart.selectCategory('Electronics');

    const categories = await shopkart.getProductCategoriesOnCurrentPage();
    expect(categories.length).toBeGreaterThan(0);
    expect(categories.every(category => category === 'Electronics')).toBe(true);
});

test('price ceiling excludes products above the selected amount', async ({ page }) => {
    const shopkart = await openCleanCatalog(page);
    const maximumPrice = 10000;
    await shopkart.setMaximumPrice(maximumPrice);

    await expect(shopkart.priceValue).toHaveText(String(maximumPrice));
    const prices = await shopkart.getProductPricesOnCurrentPage();
    expect(prices.length).toBeGreaterThan(0);
    expect(prices.every(price => price <= maximumPrice)).toBe(true);
});

test('availability filters show only products meeting each selected condition', async ({ page }) => {
    const shopkart = await openCleanCatalog(page);
    await shopkart.selectInStockOnly();

    const stockStatuses = await shopkart.getProductStockStatusesOnCurrentPage();
    expect(stockStatuses.length).toBeGreaterThan(0);
    expect(stockStatuses.every(status => status === 'In stock')).toBe(true);

    await shopkart.clearFilters();
    await shopkart.selectRatingFourAndAbove();

    const ratings = await shopkart.getProductRatingsOnCurrentPage();
    expect(ratings.length).toBeGreaterThan(0);
    expect(ratings.every(rating => rating >= 4)).toBe(true);
});

test('clear all filters restores the default catalog controls', async ({ page }) => {
    const shopkart = await openCleanCatalog(page);
    await shopkart.selectCategory('Books');
    await shopkart.selectInStockOnly();
    await shopkart.selectRatingFourAndAbove();
    await shopkart.setMaximumPrice(10000);

    await shopkart.clearFilters();

    await expect(shopkart.resultCount).toHaveText('Showing 8 of 44 products');
    await expect(shopkart.priceValue).toHaveText('60000');
    expect(await shopkart.categoryFilters.Books.isChecked()).toBe(false);
    expect(await shopkart.inStockOnlyCheckbox.isChecked()).toBe(false);
    expect(await shopkart.ratingFourAndAboveCheckbox.isChecked()).toBe(false);
});

test('sorting options order displayed products correctly', async ({ page }) => {
    const shopkart = await openCleanCatalog(page);
    const sortChecks = [
        {
            name: 'price low to high',
            value: 'price-asc',
            getValues: () => shopkart.getProductPricesOnCurrentPage(),
            compare: (left, right) => left - right
        },
        {
            name: 'price high to low',
            value: 'price-desc',
            getValues: () => shopkart.getProductPricesOnCurrentPage(),
            compare: (left, right) => right - left
        },
        {
            name: 'customer rating',
            value: 'rating',
            getValues: () => shopkart.getProductRatingsOnCurrentPage(),
            compare: (left, right) => right - left
        },
        {
            name: 'name A to Z',
            value: 'name',
            getValues: () => shopkart.getProductNamesOnCurrentPage(),
            compare: (left, right) => left.localeCompare(right, 'en')
        }
    ];

    for (const sortCheck of sortChecks) {
        await shopkart.selectSort(sortCheck.value);
        const actualValues = await sortCheck.getValues();
        expect(actualValues.length, sortCheck.name).toBeGreaterThan(1);
        expect(actualValues, sortCheck.name).toEqual([...actualValues].sort(sortCheck.compare));
    }
});

test('pagination moves between pages and handles the last page', async ({ page }) => {
    const shopkart = await openCleanCatalog(page);
    const firstPageNames = await shopkart.getProductNamesOnCurrentPage();

    expect(await shopkart.hasPreviousPage()).toBe(false);
    expect(await shopkart.hasNextPage()).toBe(true);
    await shopkart.goToNextPage();
    await expect(shopkart.currentPageButton).toHaveText('2');
    expect(await shopkart.getProductNamesOnCurrentPage()).not.toEqual(firstPageNames);

    await shopkart.goToPreviousPage();
    await expect(shopkart.currentPageButton).toHaveText('1');
    await shopkart.goToPage(6);
    await expect(shopkart.currentPageButton).toHaveText('6');
    await expect(shopkart.productNames).toHaveCount(4);
    expect(await shopkart.hasNextPage()).toBe(false);
});

test('browse to a product on the last page and open its details URL', async ({ page }) => {
    const shopkart = await openCleanCatalog(page);
    const productName = 'API Testing Handbook';
    const targetCard = shopkart.productCards.filter({ hasText: productName });

    while (await targetCard.count() === 0) {
        const currentPage = await shopkart.getCurrentPageNumber();
        expect(await shopkart.hasNextPage()).toBe(true);
        await shopkart.goToNextPage();
        await expect(shopkart.currentPageButton).toHaveText(String(currentPage + 1));
    }

    await expect(targetCard).toBeVisible();
    await shopkart.clickProductByName(productName);
    await expect(page).toHaveURL(/\/product\.html\?id=P\d{3}$/);
});
