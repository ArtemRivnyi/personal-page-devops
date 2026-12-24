# Searching several car sites at once and pricing the import

**Author:** [Artem Rivnyi](https://artemrivnyi.com/)
**Published:** October 2026, corrected December 2026
**Repository:** [ua-ie-car-scout](https://github.com/ArtemRivnyi/ua-ie-car-scout)

Car Scout searches several car listing sites from one form and estimates what a car would cost after import to Ireland. Everything here can be checked in the [public repository](https://github.com/ArtemRivnyi/ua-ie-car-scout).

## 1. What happens to a search

1. Search form: React
2. Check for a recent result: Kept in memory for 10 minutes
3. Query the chosen sites at the same time: Express
4. Convert prices to euro: Exchange rates kept for 12 hours
5. Remove duplicates and compare prices: Average, median, outliers

The code covers seven sites. The Ukrainian ones are AUTO.RIA, RST, OLX and CARS.ua. The Irish ones are DoneDeal, CarsIreland and Carzone. AUTO.RIA is queried through its API, the other six are read from their web pages. If one site fails, the others still return results.

## 2. Reading six different websites

Each site has its own reader in [server/scrapers](https://github.com/ArtemRivnyi/ua-ie-car-scout/tree/main/server/scrapers). It opens the page in headless Chromium first and falls back to a plain HTTP request if the browser is not available. Some sites build the page from embedded JSON, so the reader uses that data where it can and the HTML where it cannot.

## 3. The same car on two sites

Sellers often post one car on several sites. Two listings are merged only if they come from different sites, share the make and year, and their prices are within 3% with mileage within 5,000 km. If the mileage is missing, prices must be within 2%. The rules are in [dedupService.js](https://github.com/ArtemRivnyi/ua-ie-car-scout/blob/main/server/services/dedupService.js).

## 4. Import cost

The calculator adds shipping (€1,400 by default), 10% customs duty, 23% VAT, VRT and a NOx charge. VRT depends on CO₂ emissions; if they are unknown, it uses 20%. Cars more than 30 years old pay a flat €200. The result is an estimate, because Revenue sets the taxable value of each car itself. The formula is in [importCalcService.js](https://github.com/ArtemRivnyi/ua-ie-car-scout/blob/main/src/services/importCalcService.js).

## 5. How it is tested

172 automated tests cover the API, page readers, currency conversion, duplicate rules and calculator. They run against sample pages, so they do not depend on the live sites. Separate checks query the live sites, because those can change their pages at any time.

## 6. Current limits

- The hosted demo runs without the browser, and some sites block requests from hosting providers. In December 2026 it finds cars only on OLX and AUTO.RIA.
- Saved results live in memory and are lost when the server restarts.
- Search speed has not been measured, so this page gives no figures for it.
