"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GoogleCseProvider = void 0;
const axios_1 = __importDefault(require("axios"));
const base_1 = require("./base");
class GoogleCseProvider extends base_1.BaseSearchProvider {
    constructor() {
        super(...arguments);
        this.name = 'googleCse';
    }
    isConfigured(credentials) {
        const creds = credentials;
        return !!(creds.googleCseApiKey &&
            creds.googleCseApiKey.trim() !== '' &&
            creds.googleCseId &&
            creds.googleCseId.trim() !== '');
    }
    async search(query, options, credentials) {
        var _a, _b, _c, _d;
        const creds = credentials;
        const apiKey = creds.googleCseApiKey;
        const cx = creds.googleCseId;
        if (!apiKey || !cx) {
            return this.createErrorResponse('Google CSE API key or Search Engine ID not configured', this.name);
        }
        try {
            const startTime = Date.now();
            const params = new URLSearchParams({
                key: apiKey,
                cx,
                q: query,
                num: Math.min(options.maxResults, 10).toString(),
            });
            if (options.safeSearch) {
                params.append('safe', 'active');
            }
            const response = await axios_1.default.get(`https://www.googleapis.com/customsearch/v1?${params.toString()}`, {
                timeout: 30000,
            });
            const results = (response.data.items || []).map((r) => ({
                title: r.title,
                url: r.link,
                snippet: r.snippet,
                source: r.displayLink,
            }));
            return this.createSuccessResponse(results, this.name, {
                totalResults: ((_a = response.data.searchInformation) === null || _a === void 0 ? void 0 : _a.totalResults)
                    ? parseInt(response.data.searchInformation.totalResults, 10)
                    : results.length,
                searchTime: Date.now() - startTime,
                query,
            });
        }
        catch (error) {
            if (axios_1.default.isAxiosError(error)) {
                const message = ((_d = (_c = (_b = error.response) === null || _b === void 0 ? void 0 : _b.data) === null || _c === void 0 ? void 0 : _c.error) === null || _d === void 0 ? void 0 : _d.message) || error.message;
                return this.createErrorResponse(`Google CSE API error: ${message}`, this.name);
            }
            return this.createErrorResponse(error, this.name);
        }
    }
}
exports.GoogleCseProvider = GoogleCseProvider;
//# sourceMappingURL=googleCse.js.map