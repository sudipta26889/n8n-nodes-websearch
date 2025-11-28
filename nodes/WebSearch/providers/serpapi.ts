import type { ICredentialDataDecryptedObject } from 'n8n-workflow';
import axios from 'axios';
import type { SearchOptions, SearchResponse, SearchResult, WebSearchCredentials } from '../config/types';
import { BaseSearchProvider } from './base';

interface SerpApiOrganicResult {
	title: string;
	link: string;
	snippet: string;
	date?: string;
	displayed_link?: string;
}

interface SerpApiResponse {
	organic_results?: SerpApiOrganicResult[];
	search_metadata?: {
		total_time_taken: number;
	};
	search_information?: {
		total_results?: number;
	};
}

/**
 * SerpApi Search Provider
 * API Docs: https://serpapi.com/search-api
 * Multi-engine SERP data (Google, Bing, Yahoo, etc.)
 */
export class SerpApiProvider extends BaseSearchProvider {
	name = 'serpapi';

	async search(
		query: string,
		options: SearchOptions,
		credentials: ICredentialDataDecryptedObject
	): Promise<SearchResponse> {
		const creds = credentials as unknown as WebSearchCredentials;
		const apiKey = creds.serpApiKey;

		if (!apiKey) {
			return this.createErrorResponse('SerpApi API key not configured', this.name);
		}

		try {
			const startTime = Date.now();

			const params = new URLSearchParams({
				api_key: apiKey,
				q: query,
				engine: 'google', // Default to Google, can be extended
				num: options.maxResults.toString(),
				gl: options.region || 'us',
				hl: options.language || 'en',
			});

			if (options.safeSearch) {
				params.append('safe', 'active');
			}

			const response = await axios.get<SerpApiResponse>(
				`https://serpapi.com/search?${params.toString()}`,
				{
					timeout: 30000,
				}
			);

			const results: SearchResult[] = (response.data.organic_results || []).map((r) => ({
				title: r.title,
				url: r.link,
				snippet: r.snippet || '',
				source: r.displayed_link || new URL(r.link).hostname,
				publishedDate: r.date,
			}));

			return this.createSuccessResponse(results, this.name, {
				totalResults: response.data.search_information?.total_results || results.length,
				searchTime: Date.now() - startTime,
				query,
			});
		} catch (error) {
			if (axios.isAxiosError(error)) {
				const message = error.response?.data?.error || error.message;
				return this.createErrorResponse(`SerpApi error: ${message}`, this.name);
			}
			return this.createErrorResponse(error, this.name);
		}
	}
}
