import type { ICredentialDataDecryptedObject } from 'n8n-workflow';

/**
 * Individual search result from any provider
 */
export interface SearchResult {
	title: string;
	url: string;
	snippet: string;
	source?: string;
	publishedDate?: string;
}

/**
 * Response from a search provider
 */
export interface SearchResponse {
	success: boolean;
	results: SearchResult[];
	provider: string;
	error?: string;
	meta?: {
		totalResults?: number;
		searchTime?: number;
		query?: string;
	};
}

/**
 * Options for search queries
 */
export interface SearchOptions {
	maxResults: number;
	region: string;
	language: string;
	safeSearch: boolean;
	timeRange: 'day' | 'week' | 'month' | 'year' | 'all';
}

/**
 * Configuration for result validation
 */
export interface ValidationConfig {
	minResults: number;
	requireTitle: boolean;
	requireSnippet: boolean;
	requireUrl: boolean;
	minSnippetLength: number;
}

/**
 * Result of validation check
 */
export interface ValidationResult {
	valid: boolean;
	reason?: string;
}

/**
 * Interface that all search providers must implement
 */
export interface SearchProvider {
	name: string;
	search(query: string, options: SearchOptions, credentials: ICredentialDataDecryptedObject): Promise<SearchResponse>;
	isConfigured(credentials: ICredentialDataDecryptedObject): boolean;
}

/**
 * Provider configuration in the registry
 */
export interface ProviderConfig {
	name: string;
	requiresKey: boolean;
	keyField: string | null;
	description: string;
}

/**
 * Provider registry type
 */
export type ProviderRegistry = Record<string, ProviderConfig>;

/**
 * Credentials interface for type safety
 */
export interface WebSearchCredentials {
	tavilyApiKey?: string;
	serperApiKey?: string;
	exaApiKey?: string;
	googleCseApiKey?: string;
	googleCseId?: string;
	braveApiKey?: string;
	serpApiKey?: string;
	searchApiKey?: string;
	enableDuckDuckGo?: boolean;
}
