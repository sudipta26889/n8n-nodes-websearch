import type { SearchProvider } from '../config/types';
import type { ProviderName } from '../config/providers';

import { TavilyProvider } from './tavily';
import { SerperProvider } from './serper';
import { ExaProvider } from './exa';
import { GoogleCseProvider } from './googleCse';
import { BraveProvider } from './brave';
import { SerpApiProvider } from './serpapi';
import { SearchApiProvider } from './searchapi';
import { DuckDuckGoProvider } from './duckduckgo';

/**
 * Provider instances registry
 * Add new provider instances here when adding new providers
 */
const providers: Record<ProviderName, SearchProvider> = {
	tavily: new TavilyProvider(),
	serper: new SerperProvider(),
	exa: new ExaProvider(),
	googleCse: new GoogleCseProvider(),
	brave: new BraveProvider(),
	serpapi: new SerpApiProvider(),
	searchapi: new SearchApiProvider(),
	duckduckgo: new DuckDuckGoProvider(),
};

/**
 * Get a provider instance by name
 */
export function getProvider(name: string): SearchProvider | undefined {
	return providers[name as ProviderName];
}

/**
 * Get all available provider names
 */
export function getProviderNames(): string[] {
	return Object.keys(providers);
}

/**
 * Export all providers
 */
export {
	TavilyProvider,
	SerperProvider,
	ExaProvider,
	GoogleCseProvider,
	BraveProvider,
	SerpApiProvider,
	SearchApiProvider,
	DuckDuckGoProvider,
};
