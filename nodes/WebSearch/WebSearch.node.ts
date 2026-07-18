import type {
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';

import type { SearchOptions, SearchResponse, ValidationConfig } from './config/types';
import { getProviderSequence, getProviderOptions } from './config/providers';
import { getProvider } from './providers';
import { validateResults, createValidationConfig } from './utils/validator';

export class WebSearch implements INodeType {
	description: INodeTypeDescription = {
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
			// Query input
			{
				displayName: 'Query',
				name: 'query',
				type: 'string',
				default: '',
				required: true,
				placeholder: 'Search query...',
				description: 'The search query to execute',
			},

			// Mode selection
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

			// Provider selection (when mode = specific)
			{
				displayName: 'Provider',
				name: 'provider',
				type: 'options',
				options: getProviderOptions(),
				default: 'tavily',
				displayOptions: {
					show: {
						mode: ['specific'],
					},
				},
				description: 'The search provider to use',
			},

			// Custom priority order (when mode = auto)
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

			// Search options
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

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		const credentials = await this.getCredentials('webSearchApi');

		for (let itemIndex = 0; itemIndex < items.length; itemIndex++) {
			try {
				const query = this.getNodeParameter('query', itemIndex) as string;
				const mode = this.getNodeParameter('mode', itemIndex) as string;
				const options = this.getNodeParameter('options', itemIndex, {}) as Record<string, unknown>;

				// Build search options
				const searchOptions: SearchOptions = {
					maxResults: (options.maxResults as number) || 10,
					region: (options.region as string) || 'us',
					language: (options.language as string) || 'en',
					safeSearch: options.safeSearch !== false,
					timeRange: (options.timeRange as SearchOptions['timeRange']) || 'all',
				};

				// Build validation config
				const validationConfig: ValidationConfig = createValidationConfig({
					minResults: (options.minResults as number) || 3,
				});

				let searchResult: SearchResponse | null = null;
				const attemptedProviders: Array<{
					provider: string;
					success: boolean;
					resultCount: number;
					error?: string;
				}> = [];

				if (mode === 'specific') {
					// Use specific provider
					const providerName = this.getNodeParameter('provider', itemIndex) as string;
					const provider = getProvider(providerName);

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
				} else {
					// Auto mode with fallback
					const customPriority = this.getNodeParameter('customPriority', itemIndex, '') as string;
					const sequence = getProviderSequence(customPriority);

					for (const providerName of sequence) {
						const provider = getProvider(providerName);

						if (!provider) {
							continue;
						}

						// Skip if provider is not configured
						if (!provider.isConfigured(credentials)) {
							continue;
						}

						// Try this provider
						searchResult = await provider.search(query, searchOptions, credentials);

						attemptedProviders.push({
							provider: providerName,
							success: searchResult.success,
							resultCount: searchResult.results.length,
							error: searchResult.error,
						});

						// If successful, validate results
						if (searchResult.success && searchResult.results.length > 0) {
							const validation = validateResults(searchResult.results, validationConfig);
							if (validation.valid) {
								// Good enough results, stop trying more providers
								break;
							}
						}

						// Continue to next provider if we reach here
					}
				}

				// Prepare output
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
				} else {
					// No providers were available or configured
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
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: {
							query: this.getNodeParameter('query', itemIndex, '') as string,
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
