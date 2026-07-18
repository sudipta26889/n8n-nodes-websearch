"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebSearch = void 0;
const providers_1 = require("./config/providers");
const providers_2 = require("./providers");
const validator_1 = require("./utils/validator");
class WebSearch {
    constructor() {
        this.description = {
            displayName: 'Web Search',
            name: 'webSearch',
            icon: 'file:webSearch.svg',
            group: ['transform'],
            version: 1,
            subtitle: '={{$parameter["mode"] === "specific" ? $parameter["provider"] : "Auto Fallback"}}',
            description: 'Smart web search with multiple provider fallback (Tavily, Serper, Exa, Google CSE, Brave, SerpApi, SearchApi.io, DuckDuckGo)',
            defaults: {
                name: 'Web Search',
            },
            inputs: ['main'],
            outputs: ['main'],
            usableAsTool: true,
            credentials: [
                {
                    name: 'webSearchApi',
                    required: true,
                },
            ],
            properties: [
                {
                    displayName: 'Query',
                    name: 'query',
                    type: 'string',
                    default: '',
                    required: true,
                    placeholder: 'Search query...',
                    description: 'The search query to execute',
                },
                {
                    displayName: 'Mode',
                    name: 'mode',
                    type: 'options',
                    options: [
                        {
                            name: 'Auto (Smart Fallback)',
                            value: 'auto',
                            description: 'Try providers in sequence until good results are found',
                        },
                        {
                            name: 'Specific Provider',
                            value: 'specific',
                            description: 'Use a specific search provider',
                        },
                    ],
                    default: 'auto',
                    description: 'Search mode - auto fallback or specific provider',
                },
                {
                    displayName: 'Provider',
                    name: 'provider',
                    type: 'options',
                    options: (0, providers_1.getProviderOptions)(),
                    default: 'tavily',
                    displayOptions: {
                        show: {
                            mode: ['specific'],
                        },
                    },
                    description: 'The search provider to use',
                },
                {
                    displayName: 'Custom Priority Order',
                    name: 'customPriority',
                    type: 'string',
                    default: '',
                    placeholder: 'tavily,serper,brave,duckduckgo',
                    displayOptions: {
                        show: {
                            mode: ['auto'],
                        },
                    },
                    description: 'Comma-separated provider names in priority order. Leave empty for default: tavily,serper,exa,googleCse,brave,serpapi,searchapi,duckduckgo',
                },
                {
                    displayName: 'Options',
                    name: 'options',
                    type: 'collection',
                    placeholder: 'Add Option',
                    default: {},
                    options: [
                        {
                            displayName: 'Max Results',
                            name: 'maxResults',
                            type: 'number',
                            default: 10,
                            description: 'Maximum number of results to return',
                        },
                        {
                            displayName: 'Min Results for Success',
                            name: 'minResults',
                            type: 'number',
                            default: 3,
                            description: 'Minimum acceptable results before trying next provider (in auto mode)',
                        },
                        {
                            displayName: 'Region',
                            name: 'region',
                            type: 'string',
                            default: 'us',
                            placeholder: 'us, uk, de, fr, in...',
                            description: 'Region code for localized results',
                        },
                        {
                            displayName: 'Language',
                            name: 'language',
                            type: 'string',
                            default: 'en',
                            placeholder: 'en, es, de, fr...',
                            description: 'Language code for results',
                        },
                        {
                            displayName: 'Safe Search',
                            name: 'safeSearch',
                            type: 'boolean',
                            default: true,
                            description: 'Whether to enable safe search filtering',
                        },
                        {
                            displayName: 'Time Range',
                            name: 'timeRange',
                            type: 'options',
                            options: [
                                { name: 'All Time', value: 'all' },
                                { name: 'Past Day', value: 'day' },
                                { name: 'Past Week', value: 'week' },
                                { name: 'Past Month', value: 'month' },
                                { name: 'Past Year', value: 'year' },
                            ],
                            default: 'all',
                            description: 'Time range filter for results',
                        },
                    ],
                },
            ],
        };
    }
    async execute() {
        const items = this.getInputData();
        const returnData = [];
        const credentials = await this.getCredentials('webSearchApi');
        for (let itemIndex = 0; itemIndex < items.length; itemIndex++) {
            try {
                const query = this.getNodeParameter('query', itemIndex);
                const mode = this.getNodeParameter('mode', itemIndex);
                const options = this.getNodeParameter('options', itemIndex, {});
                const searchOptions = {
                    maxResults: options.maxResults || 10,
                    region: options.region || 'us',
                    language: options.language || 'en',
                    safeSearch: options.safeSearch !== false,
                    timeRange: options.timeRange || 'all',
                };
                const validationConfig = (0, validator_1.createValidationConfig)({
                    minResults: options.minResults || 3,
                });
                let searchResult = null;
                const attemptedProviders = [];
                if (mode === 'specific') {
                    const providerName = this.getNodeParameter('provider', itemIndex);
                    const provider = (0, providers_2.getProvider)(providerName);
                    if (!provider) {
                        throw new Error(`Unknown provider: ${providerName}`);
                    }
                    if (!provider.isConfigured(credentials)) {
                        throw new Error(`Provider ${providerName} is not configured. Please add the API key in credentials.`);
                    }
                    searchResult = await provider.search(query, searchOptions, credentials);
                    attemptedProviders.push({
                        provider: providerName,
                        success: searchResult.success,
                        resultCount: searchResult.results.length,
                        error: searchResult.error,
                    });
                }
                else {
                    const customPriority = this.getNodeParameter('customPriority', itemIndex, '');
                    const sequence = (0, providers_1.getProviderSequence)(customPriority);
                    for (const providerName of sequence) {
                        const provider = (0, providers_2.getProvider)(providerName);
                        if (!provider) {
                            continue;
                        }
                        if (!provider.isConfigured(credentials)) {
                            continue;
                        }
                        searchResult = await provider.search(query, searchOptions, credentials);
                        attemptedProviders.push({
                            provider: providerName,
                            success: searchResult.success,
                            resultCount: searchResult.results.length,
                            error: searchResult.error,
                        });
                        if (searchResult.success && searchResult.results.length > 0) {
                            const validation = (0, validator_1.validateResults)(searchResult.results, validationConfig);
                            if (validation.valid) {
                                break;
                            }
                        }
                    }
                }
                if (searchResult) {
                    returnData.push({
                        json: {
                            query,
                            success: searchResult.success,
                            results: searchResult.results,
                            provider: searchResult.provider,
                            meta: {
                                ...searchResult.meta,
                                attemptedProviders,
                                mode,
                            },
                            error: searchResult.error,
                        },
                        pairedItem: itemIndex,
                    });
                }
                else {
                    returnData.push({
                        json: {
                            query,
                            success: false,
                            results: [],
                            provider: null,
                            meta: {
                                attemptedProviders,
                                mode,
                            },
                            error: 'No search providers are configured. Please add at least one API key in credentials.',
                        },
                        pairedItem: itemIndex,
                    });
                }
            }
            catch (error) {
                if (this.continueOnFail()) {
                    returnData.push({
                        json: {
                            query: this.getNodeParameter('query', itemIndex, ''),
                            success: false,
                            results: [],
                            error: error instanceof Error ? error.message : String(error),
                        },
                        pairedItem: itemIndex,
                    });
                    continue;
                }
                throw error;
            }
        }
        return [returnData];
    }
}
exports.WebSearch = WebSearch;
//# sourceMappingURL=WebSearch.node.js.map