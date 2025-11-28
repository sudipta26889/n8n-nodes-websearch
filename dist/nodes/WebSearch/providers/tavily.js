"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TavilyProvider = void 0;
const axios_1 = __importDefault(require("axios"));
const base_1 = require("./base");
class TavilyProvider extends base_1.BaseSearchProvider {
    constructor() {
        super(...arguments);
        this.name = 'tavily';
    }
    async search(query, options, credentials) {
        var _a, _b;
        const creds = credentials;
        const apiKey = creds.tavilyApiKey;
        if (!apiKey) {
            return this.createErrorResponse('Tavily API key not configured', this.name);
        }
        try {
            const startTime = Date.now();
            const response = await axios_1.default.post('https://api.tavily.com/search', {
                api_key: apiKey,
                query,
                search_depth: 'basic',
                max_results: options.maxResults,
                include_answer: false,
                include_raw_content: false,
            }, {
                headers: {
                    'Content-Type': 'application/json',
                },
                timeout: 30000,
            });
            const results = response.data.results.map((r) => ({
                title: r.title,
                url: r.url,
                snippet: r.content,
                source: new URL(r.url).hostname,
                publishedDate: r.published_date,
            }));
            return this.createSuccessResponse(results, this.name, {
                totalResults: results.length,
                searchTime: Date.now() - startTime,
                query,
            });
        }
        catch (error) {
            if (axios_1.default.isAxiosError(error)) {
                const message = ((_b = (_a = error.response) === null || _a === void 0 ? void 0 : _a.data) === null || _b === void 0 ? void 0 : _b.message) || error.message;
                return this.createErrorResponse(`Tavily API error: ${message}`, this.name);
            }
            return this.createErrorResponse(error, this.name);
        }
    }
}
exports.TavilyProvider = TavilyProvider;
//# sourceMappingURL=tavily.js.map