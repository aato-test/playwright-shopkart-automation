import BaseClass from '../base/BaseClass.js';

class ShopkartCatalogPage extends BaseClass {
    constructor(page) {
        super(page);
        this.searchInput = page.locator('#search-input');
        this.searchButton = page.getByTestId('search-button');
        this.clearFiltersButton = page.getByTestId('clear-filters');
        this.categoryFilters = {
            Electronics: page.getByTestId('cat-electronics'),
            Fashion: page.getByTestId('cat-fashion'),
            Home: page.getByTestId('cat-home'),
            Books: page.getByTestId('cat-books')
        };
        this.priceSlider = page.getByTestId('price-max');
        this.priceValue = page.getByTestId('price-value');
        this.inStockOnlyCheckbox = page.getByTestId('in-stock-only');
        this.ratingFourAndAboveCheckbox = page.getByTestId('rating-4');
        this.sortSelect = page.getByTestId('sort-by');
        this.productCards = page.getByTestId('product-card');
        this.productNames = page.getByTestId('card-name');
        this.productPrices = page.getByTestId('card-price');
        this.productRatings = page.getByTestId('card-rating');
        this.productCategories = page.getByTestId('card-brand');
        this.productStockStatuses = page.getByTestId('card-stock');
        this.resultCount = page.getByTestId('result-count');
        this.noResultsMessage = page.getByTestId('no-results');
        this.previousPageButton = page.getByTestId('prev-page');
        this.nextPageButton = page.getByTestId('next-page');
        this.currentPageButton = page.locator('.page-btn.on');
    }

    async openShopkart() {
        await this.openURL('https://jstestingacademy.co.in/qa-apps/shopkart/index.html');
    }

    async clearFilters() {
        await this.clearFiltersButton.click();
    }

    async searchProduct(productName) {
        await this.searchInput.fill(productName);
        await this.searchButton.click();
    }

    async clearSearch() {
        await this.searchInput.fill('');
        await this.searchButton.click();
    }

    async selectCategory(category) {
        const categoryCheckbox = this.categoryFilters[category];
        if (!categoryCheckbox) {
            throw new Error(`Unknown Shopkart category: ${category}`);
        }
        await categoryCheckbox.check();
    }

    async setMaximumPrice(maximumPrice) {
        const min = Number(await this.priceSlider.getAttribute('min'));
        const max = Number(await this.priceSlider.getAttribute('max'));
        const step = Number(await this.priceSlider.getAttribute('step'));
        const stepCount = (maximumPrice - min) / step;

        if (maximumPrice < min || maximumPrice > max || !Number.isInteger(stepCount)) {
            throw new Error(`Price ceiling must be between ${min} and ${max} in steps of ${step}`);
        }

        await this.priceSlider.focus();
        await this.priceSlider.press('Home');
        for (let i = 0; i < stepCount; i += 1) {
            await this.priceSlider.press('ArrowRight');
        }
    }

    async selectInStockOnly() {
        await this.inStockOnlyCheckbox.check();
    }

    async selectRatingFourAndAbove() {
        await this.ratingFourAndAboveCheckbox.check();
    }

    async selectSort(sortValue) {
        await this.sortSelect.selectOption(sortValue);
    }

    async getProductNamesOnCurrentPage() {
        const names = await this.productNames.allTextContents();
        return names.map(name => name.trim());
    }

    async getProductPricesOnCurrentPage() {
        const prices = await this.productPrices.allTextContents();
        return prices.map(price => Number(price.replace(/[^\d]/g, '')));
    }

    async getProductRatingsOnCurrentPage() {
        const ratings = await this.productRatings.allTextContents();
        return ratings.map(rating => Number.parseFloat(rating));
    }

    async getProductCategoriesOnCurrentPage() {
        const brandAndCategories = await this.productCategories.allTextContents();
        return brandAndCategories.map(value => value.split('·').pop().trim());
    }

    async getProductStockStatusesOnCurrentPage() {
        const statuses = await this.productStockStatuses.allTextContents();
        return statuses.map(status => status.trim());
    }

    async clickProductByName(productName) {
        await this.productCards.filter({ hasText: productName }).click();
    }

    async goToPage(pageNumber) {
        await this.page.getByTestId(`page-${pageNumber}`).click();
    }

    async goToPreviousPage() {
        await this.previousPageButton.click();
    }

    async getCurrentPageNumber() {
        return Number(await this.currentPageButton.innerText());
    }

    async goToNextPage() {
        await this.nextPageButton.click();
    }

    async hasNextPage() {
        return !(await this.nextPageButton.isDisabled());
    }

    async hasPreviousPage() {
        return !(await this.previousPageButton.isDisabled());
    }
}

export default ShopkartCatalogPage;
