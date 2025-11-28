import type { ICredentialDataDecryptedObject } from 'n8n-workflow';
import axios from 'axios';
import type { SearchOptions, SearchResponse, SearchResult, WebSearchCredentials } from '../config/types';
import { BaseSearchProvider } from './base';

interface SerperOrganicResult {
	title: string;
	link: string;
	snippet: string;
	date?: string;
}

interface SerperResponse {
	organic: SerperOrganicResult[];
	searchParameters: {
		q: string;
		gl: string;
		hl: string;
	};
}

/**
 * Serper.dev Search Provider
 * API Docs: https://serper.dev/
 * Google SERPs with fast response time
 */
export class SerperProvider extends BaseSearchProvider {
	name = 'serper';

	async search(
		query: string,
		options: SearchOptions,
		credentials: ICredentialDataDecryptedObject
	): Promise<SearchResponse> {
		const creds = credentials as unknown as WebSearchCredentials;
		const apiKey = creds.serperApiKey;

		if (!apiKey) {
			return this.createErrorResponse('Serper API key not configured', this.name);
		}

		try {
			const startTime = Date.now();

			const response = await axios.post<SerperResponse>(
				'https://google.serper.dev/search',
				{
					q: query,
					num: options.maxResults,
					gl: options.region || 'us',
					hl: options.language || 'en',
				},
				{
					headers: {
						'X-API-KEY': apiKey,
						'Content-Type': 'application/json',
					},
					timeout: 30000,
				}
			);

			const results: SearchResult[] = (response.data.organic || []).map((r) => ({
				title: r.title,
				url: r.link,
				snippet: r.snippet,
				source: new URL(r.link).hostname,
				publishedDate: r.date,
			}));

			return this.createSuccessResponse(results, this.name, {
				totalResults: results.length,
				searchTime: Date.now() - startTime,
				query,
			});
		} catch (error) {
			if (axios.isAxiosError(error)) {
				const message = error.response?.data?.message || error.message;
				return this.createErrorResponse(`Serper API error: ${message}`, this.name);
			}
			return this.createErrorResponse(error, this.name);
		}
	}
}
