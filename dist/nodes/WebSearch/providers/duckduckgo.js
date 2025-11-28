"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DuckDuckGoProvider = void 0;
const duck_duck_scrape_1 = require("duck-duck-scrape");
const base_1 = require("./base");
class DuckDuckGoProvider extends base_1.BaseSearchProvider {
    constructor() {
        super(...arguments);
        this.name = 'duckduckgo';
    }
    isConfigured(credentials) {
        const creds = credentials;
        return creds.enableDuckDuckGo === true;
    }
    async search(query, options, credentials) {
        const creds = credentials;
        if (!creds.enableDuckDuckGo) {
            return this.createErrorResponse('DuckDuckGo search is not enabled', this.name);
        }
        try {
            const startTime = Date.now();
            const safeSearch = options.safeSearch
                ? duck_duck_scrape_1.SafeSearchType.STRICT
                : duck_duck_scrape_1.SafeSearchType.OFF;
            const searchResults = await (0, duck_duck_scrape_1.search)(query, {
                safeSearch,
                locale: this.mapRegionToLocale(options.region),
            });
            const results = searchResults.results
                .slice(0, options.maxResults)
                .map((r) => ({
                title: r.title,
                url: r.url,
                snippet: r.description,
                source: r.hostname,
            }));
            return this.createSuccessResponse(results, this.name, {
                totalResults: results.length,
                searchTime: Date.now() - startTime,
                query,
            });
        }
        catch (error) {
            return this.createErrorResponse(error, this.name);
        }
    }
    mapRegionToLocale(region) {
        const localeMap = {
            'us': 'en_US',
            'uk': 'en_GB',
            'gb': 'en_GB',
            'in': 'en_IN',
            'de': 'de_DE',
            'fr': 'fr_FR',
            'es': 'es_ES',
            'it': 'it_IT',
            'jp': 'ja_JP',
            'cn': 'zh_CN',
            'br': 'pt_BR',
            'au': 'en_AU',
            'ca': 'en_CA',
            '': 'en_US',
        };
        return localeMap[region.toLowerCase()] || 'en_US';
    }
}
exports.DuckDuckGoProvider = DuckDuckGoProvider;
//# sourceMappingURL=duckduckgo.js.map