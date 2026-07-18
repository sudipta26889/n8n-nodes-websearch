"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PROVIDER_CONFIG = exports.DEFAULT_PROVIDER_SEQUENCE = void 0;
exports.getProviderSequence = getProviderSequence;
exports.getProviderOptions = getProviderOptions;
exports.DEFAULT_PROVIDER_SEQUENCE = [
    'tavily',
    'serper',
    'exa',
    'googleCse',
    'brave',
    'serpapi',
    'searchapi',
    'duckduckgo',
];
exports.PROVIDER_CONFIG = {
    tavily: {
        name: 'Tavily',
        requiresKey: true,
        keyField: 'tavilyApiKey',
        description: 'AI-native search, LLM-ready results (1,000 free/month)',
    },
    serper: {
        name: 'Serper.dev',
        requiresKey: true,
        keyField: 'serperApiKey',
        description: 'Google SERPs, very fast (2,500 free queries)',
    },
    exa: {
        name: 'Exa',
        requiresKey: true,
        keyField: 'exaApiKey',
        description: 'Neural/semantic search for AI applications',
    },
    googleCse: {
        name: 'Google CSE',
        requiresKey: true,
        keyField: 'googleCseApiKey',
        description: 'Google Custom Search Engine (100 free/day)',
    },
    brave: {
        name: 'Brave Search',
        requiresKey: true,
        keyField: 'braveApiKey',
        description: 'Privacy-first, independent index (free tier)',
    },
    serpapi: {
        name: 'SerpApi',
        requiresKey: true,
        keyField: 'serpApiKey',
        description: 'Multi-engine SERP data (100 free/month)',
    },
    searchapi: {
        name: 'SearchApi.io',
        requiresKey: true,
        keyField: 'searchApiKey',
        description: 'Real-time Google SERP data with structured results',
    },
    duckduckgo: {
        name: 'DuckDuckGo',
        requiresKey: false,
        keyField: null,
        description: 'Unlimited free, no API key needed',
    },
};
function getProviderSequence(customPriority) {
    if (!customPriority || customPriority.trim() === '') {
        return [...exports.DEFAULT_PROVIDER_SEQUENCE];
    }
    const customProviders = customPriority
        .split(',')
        .map(p => p.trim().toLowerCase())
        .filter(p => p in exports.PROVIDER_CONFIG);
    if (customProviders.length === 0) {
        return [...exports.DEFAULT_PROVIDER_SEQUENCE];
    }
    return customProviders;
}
function getProviderOptions() {
    return Object.entries(exports.PROVIDER_CONFIG).map(([key, config]) => ({
        name: config.name,
        value: key,
        description: config.description,
    }));
}
//# sourceMappingURL=providers.js.map