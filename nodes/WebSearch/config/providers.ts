import type { ProviderRegistry } from './types';

/**
 * Default provider sequence - ordered by:
 * 1. AI-optimized APIs first (best for LLM use cases)
 * 2. Quality and free tier balance
 * 3. Unlimited free as last resort
 *
 * To modify the sequence, simply reorder this array.
 * To add a new provider:
 * 1. Add it to this sequence
 * 2. Add its config to PROVIDER_CONFIG
 * 3. Create its implementation in providers/
 */
export const DEFAULT_PROVIDER_SEQUENCE = [
	'tavily',      // AI-native, 1,000 free/month
	'serper',      // Google SERPs, 2,500 free
	'exa',         // Neural/semantic search
	'googleCse',   // 100/day free, reliable
	'brave',       // Privacy-first, free tier
	'serpapi',     // Multi-engine, 100/month
	'searchapi',   // Real-time Google SERP data
	'duckduckgo',  // Unlimited free, no API key needed
] as const;

export type ProviderName = typeof DEFAULT_PROVIDER_SEQUENCE[number];

/**
 * Provider configuration registry
 * Add new providers here with their configuration
 */
export const PROVIDER_CONFIG: ProviderRegistry = {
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

/**
 * Get provider sequence from custom priority string or use default
 */
export function getProviderSequence(customPriority?: string): ProviderName[] {
	if (!customPriority || customPriority.trim() === '') {
		return [...DEFAULT_PROVIDER_SEQUENCE];
	}

	const customProviders = customPriority
		.split(',')
		.map(p => p.trim().toLowerCase())
		.filter(p => p in PROVIDER_CONFIG) as ProviderName[];

	if (customProviders.length === 0) {
		return [...DEFAULT_PROVIDER_SEQUENCE];
	}

	return customProviders;
}

/**
 * Get provider options for node dropdown
 */
export function getProviderOptions(): Array<{ name: string; value: string; description: string }> {
	return Object.entries(PROVIDER_CONFIG).map(([key, config]) => ({
		name: config.name,
		value: key,
		description: config.description,
	}));
}
