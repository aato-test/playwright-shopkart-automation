# Shopkart Playwright Project Report

**Name:** Prakash S  
**Domain:** jstestingacademy.co.in / Shopkart practice application  
**Completion date:** 12 December 2026

## Project goal

Build a Playwright UI automation project for the Shopkart practice site using Page Object Model (POM). The tests describe shopper behavior and expected outcomes. Page objects hold reusable page locators and actions.

## Current project structure

- `base/BaseClass.js` - shared browser-page operations such as opening a URL and reading the page title or current URL.
- `pages/ShopkartCatalogPage.js` - Shopkart home/catalog locators and actions for search, filters, sorting, pagination, and product cards.
- `pages/ShopkartSearchProduct.js` - an earlier search-page draft that is not used by the current Shopkart test suite; the catalog page object now owns search because search and results are on the catalog screen.
- `tests/ShopkartCatalogCollector.spec.js` - visits all catalog pages and saves product names as JSON.
- `tests/ShopkartHomeSearch.spec.js` - exact-product and partial case-insensitive search scenario.
- `tests/ShopkartSearchRunner.spec.js` - search empty-results scenario.
- `tests/ShopkartCatalog.spec.js` - catalog filters, sorting, pagination, and product navigation scenarios.
- `test-data/catalogue-products.json` - catalog product-name list collected from the UI.
- `playwright.config.js` - Playwright Test configuration for Chromium, reports, screenshots, and traces.

## Phase 1 - POM and project foundation

**Purpose:** Keep reusable browser actions and Shopkart page behavior out of individual tests.

`BaseClass` provides general browser-page helpers. `ShopkartCatalogPage` extends it and keeps Shopkart-specific locators and actions together. Tests instantiate that page object, perform actions, then assert the expected result.

## Phase 2 - Catalog data collection

**Purpose:** Build an independent expected-name list for search checks and learn pagination.

The collector resets filters, reads product names from each catalog page, advances until Next is disabled, checks for 44 unique names, and writes the list to `test-data/catalogue-products.json`.

The collector was run previously and passed with 44 unique names. It traversed six pages, with eight products on each of the first five pages and four on the last page.

## Phase 3 - Home and catalog behavior

**Purpose:** Check the main product-discovery experience before opening a product.

| Test case | What it checks |
| --- | --- |
| Home page displays its default catalog state | The page starts at page 1, shows eight cards out of 44, and has the ₹60,000 price ceiling. |
| Search displays exact and partial case-insensitive matches | Searching for “Laptop Stand” displays that product; a mixed-case “lApToP” query returns all matching names from the JSON list. |
| Search with no matches shows the empty-results message | A unique unmatched query shows the no-results state and no product names. |
| Category filter shows products from that category only | Electronics filtering returns cards whose category is Electronics. |
| Price ceiling excludes products above the selected amount | A ₹10,000 ceiling is reflected in the control and all displayed prices are at or below it. |
| Availability filters show products meeting each selected condition | In-stock filtering returns only in-stock products; after resetting, the four-star filter returns only products rated 4.0 or higher. |
| Clear all filters restores the default catalog controls | The category, stock, and rating selections clear, price returns to ₹60,000, and the full catalog count returns. |
| Sorting options order displayed products correctly | One grouped test checks price low to high, price high to low, customer rating, and name A to Z. |
| Pagination moves between pages and handles the last page | Next and Previous change pages, page 6 contains four products, and Next is disabled there. |
| Browse to a product on the last page and open its details URL | The shopper starts at page 1, advances through the catalog until “API Testing Handbook” appears, opens its card, and reaches a product detail URL. |

**Execution status:** These feature tests have been written but were not run during this report update. The catalog collector has the previous successful run noted above.

There are currently 10 home/catalog behavior tests plus the one catalog-collection test: 11 cases total.

JavaScript syntax checks passed for the page object and test files, and both JSON files parsed successfully. These checks do not establish that the newly written UI tests pass in a browser.

## Phase 4 - Product details and cart (planned)

**Purpose:** Verify that a selected product can be inspected and added to a cart correctly.

Planned coverage includes product title and price on the detail page, quantity controls, adding a chosen quantity to the cart, cart line-item name and quantity, and Buy Now navigation.

## Phase 5 - Pincode, checkout, and orders (planned)

**Purpose:** Verify delivery checks and order details in the practice application.

Planned coverage includes valid and invalid pincode behavior, checkout form validation, order placement in this practice environment, and verification of the placed order’s product name, quantity, and other visible details.

## Phase 6 - API and CI/CD roadmap topics (planned)

These are later roadmap topics from the learning plan: API checks, AI-assisted test generation, Playwright MCP, and GitHub Actions. They are not implemented in the current UI project phase.

## Running the project

- `npm test` or `npm run test:shopkart` - run the full Playwright suite.
- `npm run test:catalogue-collector` - regenerate the catalog JSON using the UI collector.
- `npm run report` - open the Playwright HTML report after a test run.

The Playwright configuration currently uses headed Chromium, one worker, and the HTML report. The expected product total is fixed at 44 in the collector and report; update that expectation and regenerate the JSON if the practice catalog changes.
