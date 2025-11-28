import type { ICredentialDataDecryptedObject } from 'n8n-workflow';
import axios from 'axios';
import type { SearchOptions, SearchResponse, SearchResult, WebSearchCredentials } from '../config/types';
import { BaseSearchProvider } from './base';

interface ExaResult {
	title: string;
	url: string;
	text?: string;
	publishedDate?: string;
	author?: string;
}

interface ExaResponse {
	results: ExaResult[];
	autopromptString?: string;
}

/**
 * Exa Search Provider
 * API Docs: https://docs.exa.ai/
 * Neural/semantic search for AI applications
 */
export class ExaProvider extends BaseSearchProvider {
	name = 'exa';

	async search(
		query: string,
		options: SearchOptions,
		credentials: ICredentialDataDecryptedObject
	): Promise<SearchResponse> {
		const creds = credentials as unknown as WebSearchCredentials;
		const apiKey = creds.exaApiKey;

		if (!apiKey) {
			return this.createErrorResponse('Exa API key not configured', this.name);
		}

		try {
			const startTime = Date.now();

			const response = await axios.post<ExaResponse>(
				'https://api.exa.ai/search',
				{
					query,
					numResults: options.maxResults,
					type: 'auto', // auto | neural | keyword
					useAutoprompt: true,
					contents: {
						text: { maxCharacters: 500 },
					},
				},
				{
					headers: {
						'x-api-key': apiKey,
						'Content-Type': 'application/json',
					},
					timeout: 30000,
				}
			);

			const results: SearchResult[] = response.data.results.map((r) => ({
				title: r.title || '',
				url: r.url,
				snippet: r.text || '',
				source: new URL(r.url).hostname,
				publishedDate: r.publishedDate,
			}));

			return this.createSuccessResponse(results, this.name, {
				totalResults: results.length,
				searchTime: Date.now() - startTime,
				query,
			});
		} catch (error) {
			if (axios.isAxiosError(error)) {
				const message = error.response?.data?.error || error.response?.data?.message || error.message;
				return this.createErrorResponse(`Exa API error: ${message}`, this.name);
			}
			return this.createErrorResponse(error, this.name);
		}
	}
}
