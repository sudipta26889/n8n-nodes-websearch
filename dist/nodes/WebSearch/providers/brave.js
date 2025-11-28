"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BraveProvider = void 0;
const axios_1 = __importDefault(require("axios"));
const base_1 = require("./base");
class BraveProvider extends base_1.BaseSearchProvider {
    constructor() {
        super(...arguments);
        this.name = 'brave';
    }
    async search(query, options, credentials) {
        var _a, _b, _c;
        const creds = credentials;
        const apiKey = creds.braveApiKey;
        if (!apiKey) {
            return this.createErrorResponse('Brave Search API key not configured', this.name);
        }
        try {
            const startTime = Date.now();
            const params = new URLSearchParams({
                q: query,
                count: Math.min(options.maxResults, 20).toString(),
                country: options.region || 'us',
            });
            if (options.safeSearch) {
                params.append('safesearch', 'strict');
            }
            const response = await axios_1.default.get(`https://api.search.brave.com/res/v1/web/search?${params.toString()}`, {
                headers: {
                    'X-Subscription-Token': apiKey,
                    'Accept': 'application/json',
                },
                timeout: 30000,
            });
            const results = (((_a = response.data.web) === null || _a === void 0 ? void 0 : _a.results) || []).map((r) => ({
                title: r.title,
                url: r.url,
                snippet: r.description,
                source: new URL(r.url).hostname,
                publishedDate: r.age,
            }));
            return this.createSuccessResponse(results, this.name, {
                totalResults: results.length,
                searchTime: Date.now() - startTime,
                query,
            });
        }
        catch (error) {
            if (axios_1.default.isAxiosError(error)) {
                const message = ((_c = (_b = error.response) === null || _b === void 0 ? void 0 : _b.data) === null || _c === void 0 ? void 0 : _c.message) || error.message;
                return this.createErrorResponse(`Brave Search API error: ${message}`, this.name);
            }
            return this.createErrorResponse(error, this.name);
        }
    }
}
exports.BraveProvider = BraveProvider;
//# sourceMappingURL=brave.js.map