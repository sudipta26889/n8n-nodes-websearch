"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SerperProvider = void 0;
const axios_1 = __importDefault(require("axios"));
const base_1 = require("./base");
class SerperProvider extends base_1.BaseSearchProvider {
    constructor() {
        super(...arguments);
        this.name = 'serper';
    }
    async search(query, options, credentials) {
        var _a, _b;
        const creds = credentials;
        const apiKey = creds.serperApiKey;
        if (!apiKey) {
            return this.createErrorResponse('Serper API key not configured', this.name);
        }
        try {
            const startTime = Date.now();
            const response = await axios_1.default.post('https://google.serper.dev/search', {
                q: query,
                num: options.maxResults,
                gl: options.region || 'us',
                hl: options.language || 'en',
            }, {
                headers: {
                    'X-API-KEY': apiKey,
                    'Content-Type': 'application/json',
                },
                timeout: 30000,
            });
            const results = (response.data.organic || []).map((r) => ({
                title: r.title,
                url: r.link,
                snippet: r.snippet,
                source: new URL(r.link).hostname,
                publishedDate: r.date,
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
                return this.createErrorResponse(`Serper API error: ${message}`, this.name);
            }
            return this.createErrorResponse(error, this.name);
        }
    }
}
exports.SerperProvider = SerperProvider;
//# sourceMappingURL=serper.js.map