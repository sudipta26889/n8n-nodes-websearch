"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BaseSearchProvider = void 0;
const providers_1 = require("../config/providers");
class BaseSearchProvider {
    isConfigured(credentials) {
        const config = providers_1.PROVIDER_CONFIG[this.name.toLowerCase()];
        if (!config)
            return false;
        if (!config.requiresKey) {
            const creds = credentials;
            if (this.name.toLowerCase() === 'duckduckgo') {
                return creds.enableDuckDuckGo === true;
            }
            return true;
        }
        const keyField = config.keyField;
        if (!keyField)
            return false;
        const apiKey = credentials[keyField];
        return !!apiKey && apiKey.trim() !== '';
    }
    createErrorResponse(error, providerName) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        return {
            success: false,
            results: [],
            provider: providerName,
            error: errorMessage,
        };
    }
    createSuccessResponse(results, providerName, meta) {
        return {
            success: true,
            results,
            provider: providerName,
            meta,
        };
    }
}
exports.BaseSearchProvider = BaseSearchProvider;
//# sourceMappingURL=base.js.map