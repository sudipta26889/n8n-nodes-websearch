"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SerpApiProvider = void 0;
const axios_1 = __importDefault(require("axios"));
const base_1 = require("./base");
class SerpApiProvider extends base_1.BaseSearchProvider {
    constructor() {
        super(...arguments);
        this.name = 'serpapi';
    }
    async search(query, options, credentials) {
        var _a, _b, _c;
        const creds = credentials;
        const apiKey = creds.serpApiKey;
        if (!apiKey) {
            return this.createErrorResponse('SerpApi API key not configured', this.name);
        }
        try {
            const startTime = Date.now();
            const params = new URLSearchParams({
                api_key: apiKey,
                q: query,
                engine: 'google',
                num: options.maxResults.toString(),
                gl: options.region || 'us',
                hl: options.language || 'en',
            });
            if (options.safeSearch) {
                params.append('safe', 'active');
            }
            const response = await axios_1.default.get(`https://serpapi.com/search?${params.toString()}`, {
                timeout: 30000,
            });
            const results = (response.data.organic_results || []).map((r) => ({
                title: r.title,
                url: r.link,
                snippet: r.snippet || '',
                source: r.displayed_link || new URL(r.link).hostname,
                publishedDate: r.date,
            }));
            return this.createSuccessResponse(results, this.name, {
                totalResults: ((_a = response.data.search_information) === null || _a === void 0 ? void 0 : _a.total_results) || results.length,
                searchTime: Date.now() - startTime,
                query,
            });
        }
        catch (error) {
            if (axios_1.default.isAxiosError(error)) {
                const message = ((_c = (_b = error.response) === null || _b === void 0 ? void 0 : _b.data) === null || _c === void 0 ? void 0 : _c.error) || error.message;
                return this.createErrorResponse(`SerpApi error: ${message}`, this.name);
            }
            return this.createErrorResponse(error, this.name);
        }
    }
}
exports.SerpApiProvider = SerpApiProvider;
//# sourceMappingURL=serpapi.js.map