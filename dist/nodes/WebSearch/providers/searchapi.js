"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SearchApiProvider = void 0;
const axios_1 = __importDefault(require("axios"));
const base_1 = require("./base");
class SearchApiProvider extends base_1.BaseSearchProvider {
    constructor() {
        super(...arguments);
        this.name = 'searchapi';
    }
    async search(query, options, credentials) {
        var _a, _b, _c, _d;
        const creds = credentials;
        const apiKey = creds.searchApiKey;
        if (!apiKey) {
            return this.createErrorResponse('SearchApi API key not configured', this.name);
        }
        try {
            const startTime = Date.now();
            const params = new URLSearchParams({
                api_key: apiKey,
                q: query,
                engine: 'google',
                gl: options.region || 'us',
                hl: options.language || 'en',
            });
            const response = await axios_1.default.get(`https://www.searchapi.io/api/v1/search?${params.toString()}`, {
                timeout: 30000,
            });
            const results = (response.data.organic_results || [])
                .slice(0, options.maxResults)
                .map((result) => ({
                title: result.title,
                url: result.link,
                snippet: result.snippet || '',
                source: result.source || new URL(result.link).hostname,
                publishedDate: result.date,
            }));
            return this.createSuccessResponse(results, this.name, {
                totalResults: ((_a = response.data.search_information) === null || _a === void 0 ? void 0 : _a.total_results) || results.length,
                searchTime: ((_b = response.data.search_metadata) === null || _b === void 0 ? void 0 : _b.total_time_taken)
                    ? Math.round(response.data.search_metadata.total_time_taken * 1000)
                    : Date.now() - startTime,
                query,
            });
        }
        catch (error) {
            if (axios_1.default.isAxiosError(error)) {
                const message = ((_d = (_c = error.response) === null || _c === void 0 ? void 0 : _c.data) === null || _d === void 0 ? void 0 : _d.error) || error.message;
                return this.createErrorResponse(`SearchApi error: ${message}`, this.name);
            }
            return this.createErrorResponse(error, this.name);
        }
    }
}
exports.SearchApiProvider = SearchApiProvider;
//# sourceMappingURL=searchapi.js.map