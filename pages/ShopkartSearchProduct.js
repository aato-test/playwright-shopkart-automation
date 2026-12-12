import BaseClass from '../base/BaseClass.js';

class ShopkartSearchPage extends BaseClass {
    constructor(page) {
        super(page);

        this.searchBox = page.locator('#search-input').first();
    }

    async openShopkart() {
        await this.openURL('https://jstestingacademy.co.in/qa-apps/shopkart/index.html');
    }

    async searchProduct(productName) {
        await this.searchBox.waitFor({
            state: 'visible',
            timeout: 15000
        });

        await this.searchBox.fill(productName);

        await this.searchBox.press('Enter');

       await this.page.waitForURL(/\/search\?q=/);
    }
}

export default ShopkartSearchPage;