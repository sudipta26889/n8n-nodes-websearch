import type { ICredentialDataDecryptedObject } from 'n8n-workflow';
import axios from 'axios';
import type { SearchOptions, SearchResponse, SearchResult, WebSearchCredentials } from '../config/types';
import { BaseSearchProvider } from './base';

interface GoogleCseItem {
	title: string;
	link: string;
	snippet: string;
	displayLink: string;
}

interface GoogleCseResponse {
	items?: GoogleCseItem[];
	searchInformation?: {
		totalResults: string;
		searchTime: number;
	};
}

/**
 * Google Custom Search Engine Provider
 * API Docs: https://developers.google.com/custom-search/v1/overview
 * Reliable traditional search (100 free queries/day)
 */
export class GoogleCseProvider extends BaseSearchProvider {
	name = 'googleCse';

	isConfigured(credentials: ICredentialDataDecryptedObject): boolean {
		const creds = credentials as unknown as WebSearchCredentials;
		// Google CSE requires both API key and Search Engine ID
		return !!(
			creds.googleCseApiKey &&
			creds.googleCseApiKey.trim() !== '' &&
			creds.googleCseId &&
			creds.googleCseId.trim() !== ''
		);
	}

	async search(
		query: string,
		options: SearchOptions,
		credentials: ICredentialDataDecryptedObject
	): Promise<SearchResponse> {
		const creds = credentials as unknown as WebSearchCredentials;
		const apiKey = creds.googleCseApiKey;
		const cx = creds.googleCseId;

		if (!apiKey || !cx) {
			return this.createErrorResponse('Google CSE API key or Search Engine ID not configured', this.name);
		}

		try {
			const startTime = Date.now();

			const params = new URLSearchParams({
				key: apiKey,
				cx,
				q: query,
				num: Math.min(options.maxResults, 10).toString(), // Google CSE max is 10 per request
			});

			if (options.safeSearch) {
				params.append('safe', 'active');
			}

			const response = await axios.get<GoogleCseResponse>(
				`https://www.googleapis.com/customsearch/v1?${params.toString()}`,
				{
					timeout: 30000,
				}
			);

			const results: SearchResult[] = (response.data.items || []).map((r) => ({
				title: r.title,
				url: r.link,
				snippet: r.snippet,
				source: r.displayLink,
			}));

			return this.createSuccessResponse(results, this.name, {
				totalResults: response.data.searchInformation?.totalResults
					? parseInt(response.data.searchInformation.totalResults, 10)
					: results.length,
				searchTime: Date.now() - startTime,
				query,
			});
		} catch (error) {
			if (axios.isAxiosError(error)) {
				const message = error.response?.data?.error?.message || error.message;
				return this.createErrorResponse(`Google CSE API error: ${message}`, this.name);
			}
			return this.createErrorResponse(error, this.name);
		}
	}
}
