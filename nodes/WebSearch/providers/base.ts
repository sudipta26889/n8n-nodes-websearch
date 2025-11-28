import type { ICredentialDataDecryptedObject } from 'n8n-workflow';
import type { SearchProvider, SearchOptions, SearchResponse, WebSearchCredentials } from '../config/types';
import { PROVIDER_CONFIG } from '../config/providers';

/**
 * Abstract base class for search providers
 * Provides common functionality and enforces interface
 */
export abstract class BaseSearchProvider implements SearchProvider {
	abstract name: string;

	/**
	 * Execute search query against the provider
	 */
	abstract search(
		query: string,
		options: SearchOptions,
		credentials: ICredentialDataDecryptedObject
	): Promise<SearchResponse>;

	/**
	 * Check if the provider is configured with required credentials
	 */
	isConfigured(credentials: ICredentialDataDecryptedObject): boolean {
		const config = PROVIDER_CONFIG[this.name.toLowerCase()];
		if (!config) return false;

		if (!config.requiresKey) {
			// For providers like DuckDuckGo that don't need API key
			const creds = credentials as unknown as WebSearchCredentials;
			if (this.name.toLowerCase() === 'duckduckgo') {
				return creds.enableDuckDuckGo === true;
			}
			return true;
		}

		const keyField = config.keyField;
		if (!keyField) return false;

		const apiKey = credentials[keyField] as string | undefined;
		return !!apiKey && apiKey.trim() !== '';
	}

	/**
	 * Create a standardized error response
	 */
	protected createErrorResponse(error: unknown, providerName: string): SearchResponse {
		const errorMessage = error instanceof Error ? error.message : String(error);
		return {
			success: false,
			results: [],
			provider: providerName,
			error: errorMessage,
		};
	}

	/**
	 * Create a successful response
	 */
	protected createSuccessResponse(
		results: SearchResponse['results'],
		providerName: string,
		meta?: SearchResponse['meta']
	): SearchResponse {
		return {
			success: true,
			results,
			provider: providerName,
			meta,
		};
	}
}
