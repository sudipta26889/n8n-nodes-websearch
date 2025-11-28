import type { ICredentialDataDecryptedObject } from 'n8n-workflow';
import axios from 'axios';
import type { SearchOptions, SearchResponse, SearchResult, WebSearchCredentials } from '../config/types';
import { BaseSearchProvider } from './base';

interface TavilyResult {
	title: string;
	url: string;
	content: string;
	score: number;
	published_date?: string;
}

interface TavilyResponse {
	results: TavilyResult[];
	query: string;
	response_time: number;
}

/**
 * Tavily Search Provider
 * API Docs: https://docs.tavily.com/
 * AI-native search with LLM-ready results
 */
export class TavilyProvider extends BaseSearchProvider {
	name = 'tavily';

	async search(
		query: string,
		options: SearchOptions,
		credentials: ICredentialDataDecryptedObject
	): Promise<SearchResponse> {
		const creds = credentials as unknown as WebSearchCredentials;
		const apiKey = creds.tavilyApiKey;

		if (!apiKey) {
			return this.createErrorResponse('Tavily API key not configured', this.name);
		}

		try {
			const startTime = Date.now();

			const response = await axios.post<TavilyResponse>(
				'https://api.tavily.com/search',
				{
					api_key: apiKey,
					query,
					search_depth: 'basic',
					max_results: options.maxResults,
					include_answer: false,
					include_raw_content: false,
				},
				{
					headers: {
						'Content-Type': 'application/json',
					},
					timeout: 30000,
				}
			);

			const results: SearchResult[] = response.data.results.map((r) => ({
				title: r.title,
				url: r.url,
				snippet: r.content,
				source: new URL(r.url).hostname,
				publishedDate: r.published_date,
			}));

			return this.createSuccessResponse(results, this.name, {
				totalResults: results.length,
				searchTime: Date.now() - startTime,
				query,
			});
		} catch (error) {
			if (axios.isAxiosError(error)) {
				const message = error.response?.data?.message || error.message;
				return this.createErrorResponse(`Tavily API error: ${message}`, this.name);
			}
			return this.createErrorResponse(error, this.name);
		}
	}
}
