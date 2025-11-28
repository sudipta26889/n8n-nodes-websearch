"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExaProvider = void 0;
const axios_1 = __importDefault(require("axios"));
const base_1 = require("./base");
class ExaProvider extends base_1.BaseSearchProvider {
    constructor() {
        super(...arguments);
        this.name = 'exa';
    }
    async search(query, options, credentials) {
        var _a, _b, _c, _d;
        const creds = credentials;
        const apiKey = creds.exaApiKey;
        if (!apiKey) {
            return this.createErrorResponse('Exa API key not configured', this.name);
        }
        try {
            const startTime = Date.now();
            const response = await axios_1.default.post('https://api.exa.ai/search', {
                query,
                numResults: options.maxResults,
                type: 'auto',
                useAutoprompt: true,
                contents: {
                    text: { maxCharacters: 500 },
                },
            }, {
                headers: {
                    'x-api-key': apiKey,
                    'Content-Type': 'application/json',
                },
                timeout: 30000,
            });
            const results = response.data.results.map((r) => ({
                title: r.title || '',
                url: r.url,
                snippet: r.text || '',
                source: new URL(r.url).hostname,
                publishedDate: r.publishedDate,
            }));
            return this.createSuccessResponse(results, this.name, {
                totalResults: results.length,
                searchTime: Date.now() - startTime,
                query,
            });
        }
        catch (error) {
            if (axios_1.default.isAxiosError(error)) {
                const message = ((_b = (_a = error.response) === null || _a === void 0 ? void 0 : _a.data) === null || _b === void 0 ? void 0 : _b.error) || ((_d = (_c = error.response) === null || _c === void 0 ? void 0 : _c.data) === null || _d === void 0 ? void 0 : _d.message) || error.message;
                return this.createErrorResponse(`Exa API error: ${message}`, this.name);
            }
            return this.createErrorResponse(error, this.name);
        }
    }
}
exports.ExaProvider = ExaProvider;
//# sourceMappingURL=exa.js.map