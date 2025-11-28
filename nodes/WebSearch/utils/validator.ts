import type { SearchResult, ValidationConfig, ValidationResult } from '../config/types';

/**
 * Default validation configuration
 */
export const DEFAULT_VALIDATION_CONFIG: ValidationConfig = {
	minResults: 3,
	requireTitle: true,
	requireSnippet: true,
	requireUrl: true,
	minSnippetLength: 20,
};

/**
 * Validate search results against configured criteria
 * Implements both count AND quality checks
 */
export function validateResults(
	results: SearchResult[],
	config: ValidationConfig = DEFAULT_VALIDATION_CONFIG
): ValidationResult {
	// Check 1: Minimum result count
	if (results.length < config.minResults) {
		return {
			valid: false,
			reason: `Insufficient results: got ${results.length}, need at least ${config.minResults}`,
		};
	}

	// Check 2: Quality validation for each result
	const qualityResults = results.filter((result) => {
		// Check title requirement
		if (config.requireTitle && (!result.title || result.title.trim() === '')) {
			return false;
		}

		// Check URL requirement
		if (config.requireUrl && (!result.url || result.url.trim() === '')) {
			return false;
		}

		// Check snippet requirement with minimum length
		if (config.requireSnippet) {
			if (!result.snippet || result.snippet.trim().length < config.minSnippetLength) {
				return false;
			}
		}

		return true;
	});

	// Verify we have enough quality results
	if (qualityResults.length < config.minResults) {
		return {
			valid: false,
			reason: `Insufficient quality results: got ${qualityResults.length} valid results out of ${results.length} total, need at least ${config.minResults}`,
		};
	}

	return { valid: true };
}

/**
 * Create validation config from node parameters
 */
export function createValidationConfig(params: {
	minResults?: number;
	requireTitle?: boolean;
	requireSnippet?: boolean;
	requireUrl?: boolean;
	minSnippetLength?: number;
}): ValidationConfig {
	return {
		minResults: params.minResults ?? DEFAULT_VALIDATION_CONFIG.minResults,
		requireTitle: params.requireTitle ?? DEFAULT_VALIDATION_CONFIG.requireTitle,
		requireSnippet: params.requireSnippet ?? DEFAULT_VALIDATION_CONFIG.requireSnippet,
		requireUrl: params.requireUrl ?? DEFAULT_VALIDATION_CONFIG.requireUrl,
		minSnippetLength: params.minSnippetLength ?? DEFAULT_VALIDATION_CONFIG.minSnippetLength,
	};
}
