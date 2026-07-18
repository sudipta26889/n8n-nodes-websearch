import type { ICredentialDataDecryptedObject } from 'n8n-workflow';
import axios from 'axios';
import type { SearchOptions, SearchResponse, SearchResult, WebSearchCredentials } from '../config/types';
import { BaseSearchProvider } from './base';

interface SearchApiOrganicResult {
	title: string;
	link: string;
	snippet?: string;
	source?: string;
	date?: string;
}

interface SearchApiResponse {
	organic_results?: SearchApiOrganicResult[];
	search_metadata?: {
		total_time_taken?: number;
	};
	search_information?: {
		total_results?: number;
	};
}

/**
 * SearchApi.io Search Provider
 * API Docs: https://www.searchapi.io/docs/google
 * Google SERP data with structured organic results
 */
export class SearchApiProvider extends BaseSearchProvider {
	name = 'searchapi';

	async search(
		query: string,
		options: SearchOptions,
		credentials: ICredentialDataDecryptedObject
	): Promise<SearchResponse> {
		const creds = credentials as unknown as WebSearchCredentials;
		const apiKey = creds.searchApiKey;

		if (!apiKey) {
			return this.createErrorResponse('SearchApi API key not configured', this.name);
		}

		try {
			const startTime = Date.now();

			const params = new URLSearchParams({
				api_key: apiKey,
				q: query,
				engine: 'google',
				gl: options.region || 'us',
				hl: options.language || 'en',
			});

			const response = await axios.get<SearchApiResponse>(
				`https://www.searchapi.io/api/v1/search?${params.toString()}`,
				{
					timeout: 30000,
				}
			);

			const results: SearchResult[] = (response.data.organic_results || [])
				.slice(0, options.maxResults)
				.map((result) => ({
					title: result.title,
					url: result.link,
					snippet: result.snippet || '',
					source: result.source || new URL(result.link).hostname,
					publishedDate: result.date,
				}));

			return this.createSuccessResponse(results, this.name, {
				totalResults: response.data.search_information?.total_results || results.length,
				searchTime: response.data.search_metadata?.total_time_taken
					? Math.round(response.data.search_metadata.total_time_taken * 1000)
					: Date.now() - startTime,
				query,
			});
		} catch (error) {
			if (axios.isAxiosError(error)) {
				const message = error.response?.data?.error || error.message;
				return this.createErrorResponse(`SearchApi error: ${message}`, this.name);
			}
			return this.createErrorResponse(error, this.name);
		}
	}
}
