"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEFAULT_VALIDATION_CONFIG = void 0;
exports.validateResults = validateResults;
exports.createValidationConfig = createValidationConfig;
exports.DEFAULT_VALIDATION_CONFIG = {
    minResults: 3,
    requireTitle: true,
    requireSnippet: true,
    requireUrl: true,
    minSnippetLength: 20,
};
function validateResults(results, config = exports.DEFAULT_VALIDATION_CONFIG) {
    if (results.length < config.minResults) {
        return {
            valid: false,
            reason: `Insufficient results: got ${results.length}, need at least ${config.minResults}`,
        };
    }
    const qualityResults = results.filter((result) => {
        if (config.requireTitle && (!result.title || result.title.trim() === '')) {
            return false;
        }
        if (config.requireUrl && (!result.url || result.url.trim() === '')) {
            return false;
        }
        if (config.requireSnippet) {
            if (!result.snippet || result.snippet.trim().length < config.minSnippetLength) {
                return false;
            }
        }
        return true;
    });
    if (qualityResults.length < config.minResults) {
        return {
            valid: false,
            reason: `Insufficient quality results: got ${qualityResults.length} valid results out of ${results.length} total, need at least ${config.minResults}`,
        };
    }
    return { valid: true };
}
function createValidationConfig(params) {
    var _a, _b, _c, _d, _e;
    return {
        minResults: (_a = params.minResults) !== null && _a !== void 0 ? _a : exports.DEFAULT_VALIDATION_CONFIG.minResults,
        requireTitle: (_b = params.requireTitle) !== null && _b !== void 0 ? _b : exports.DEFAULT_VALIDATION_CONFIG.requireTitle,
        requireSnippet: (_c = params.requireSnippet) !== null && _c !== void 0 ? _c : exports.DEFAULT_VALIDATION_CONFIG.requireSnippet,
        requireUrl: (_d = params.requireUrl) !== null && _d !== void 0 ? _d : exports.DEFAULT_VALIDATION_CONFIG.requireUrl,
        minSnippetLength: (_e = params.minSnippetLength) !== null && _e !== void 0 ? _e : exports.DEFAULT_VALIDATION_CONFIG.minSnippetLength,
    };
}
//# sourceMappingURL=validator.js.map