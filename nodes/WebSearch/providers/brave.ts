import type { ICredentialDataDecryptedObject } from 'n8n-workflow';
import axios from 'axios';
import type { SearchOptions, SearchResponse, SearchResult, WebSearchCredentials } from '../config/types';
import { BaseSearchProvider } from './base';

interface BraveWebResult {
	title: string;
	url: string;
	description: string;
	age?: string;
}

interface BraveResponse {
	web?: {
		results: BraveWebResult[];
	};
	query?: {
		original: string;
	};
}

/**
 * Brave Search Provider
 * API Docs: https://brave.com/search/api/
 * Privacy-first search with independent index
 */
export class BraveProvider extends BaseSearchProvider {
	name = 'brave';

	async search(
		query: string,
		options: SearchOptions,
		credentials: ICredentialDataDecryptedObject
	): Promise<SearchResponse> {
		const creds = credentials as unknown as WebSearchCredentials;
		const apiKey = creds.braveApiKey;

		if (!apiKey) {
			return this.createErrorResponse('Brave Search API key not configured', this.name);
		}

		try {
			const startTime = Date.now();

			const params = new URLSearchParams({
				q: query,
				count: Math.min(options.maxResults, 20).toString(), // Brave max is 20
				country: options.region || 'us',
			});

			if (options.safeSearch) {
				params.append('safesearch', 'strict');
			}

			const response = await axios.get<BraveResponse>(
				`https://api.search.brave.com/res/v1/web/search?${params.toString()}`,
				{
					headers: {
						'X-Subscription-Token': apiKey,
						'Accept': 'application/json',
					},
					timeout: 30000,
				}
			);

			const results: SearchResult[] = (response.data.web?.results || []).map((r) => ({
				title: r.title,
				url: r.url,
				snippet: r.description,
				source: new URL(r.url).hostname,
				publishedDate: r.age,
			}));

			return this.createSuccessResponse(results, this.name, {
				totalResults: results.length,
				searchTime: Date.now() - startTime,
				query,
			});
		} catch (error) {
			if (axios.isAxiosError(error)) {
				const message = error.response?.data?.message || error.message;
				return this.createErrorResponse(`Brave Search API error: ${message}`, this.name);
			}
			return this.createErrorResponse(error, this.name);
		}
	}
}
