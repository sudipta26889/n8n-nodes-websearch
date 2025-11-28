import type { ICredentialDataDecryptedObject } from 'n8n-workflow';
import { search, SafeSearchType } from 'duck-duck-scrape';
import type { SearchOptions, SearchResponse, SearchResult, WebSearchCredentials } from '../config/types';
import { BaseSearchProvider } from './base';

/**
 * DuckDuckGo Search Provider
 * Uses duck-duck-scrape npm package (pure Node.js)
 * No API key required - unlimited free searches
 * Last resort fallback provider
 */
export class DuckDuckGoProvider extends BaseSearchProvider {
	name = 'duckduckgo';

	isConfigured(credentials: ICredentialDataDecryptedObject): boolean {
		const creds = credentials as unknown as WebSearchCredentials;
		return creds.enableDuckDuckGo === true;
	}

	async search(
		query: string,
		options: SearchOptions,
		credentials: ICredentialDataDecryptedObject
	): Promise<SearchResponse> {
		const creds = credentials as unknown as WebSearchCredentials;

		if (!creds.enableDuckDuckGo) {
			return this.createErrorResponse('DuckDuckGo search is not enabled', this.name);
		}

		try {
			const startTime = Date.now();

			// Map safe search option
			const safeSearch = options.safeSearch
				? SafeSearchType.STRICT
				: SafeSearchType.OFF;

			// Perform search
			const searchResults = await search(query, {
				safeSearch,
				locale: this.mapRegionToLocale(options.region),
			});

			// Map results to our format
			const results: SearchResult[] = searchResults.results
				.slice(0, options.maxResults)
				.map((r) => ({
					title: r.title,
					url: r.url,
					snippet: r.description,
					source: r.hostname,
				}));

			return this.createSuccessResponse(results, this.name, {
				totalResults: results.length,
				searchTime: Date.now() - startTime,
				query,
			});
		} catch (error) {
			return this.createErrorResponse(error, this.name);
		}
	}

	/**
	 * Map common region codes to DuckDuckGo locale format
	 */
	private mapRegionToLocale(region: string): string {
		const localeMap: Record<string, string> = {
			'us': 'en_US',
			'uk': 'en_GB',
			'gb': 'en_GB',
			'in': 'en_IN',
			'de': 'de_DE',
			'fr': 'fr_FR',
			'es': 'es_ES',
			'it': 'it_IT',
			'jp': 'ja_JP',
			'cn': 'zh_CN',
			'br': 'pt_BR',
			'au': 'en_AU',
			'ca': 'en_CA',
			'': 'en_US',
		};

		return localeMap[region.toLowerCase()] || 'en_US';
	}
}
