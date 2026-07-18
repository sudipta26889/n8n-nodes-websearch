import type {
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class WebSearchApi implements ICredentialType {
	name = 'webSearchApi';

	displayName = 'Web Search API';

	documentationUrl = 'https://github.com/sudipta26889/n8n-nodes-websearch';

	properties: INodeProperties[] = [
		// === Tavily ===
		{
			displayName: 'Tavily API Key',
			name: 'tavilyApiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			description: 'API key from tavily.com (1,000 free searches/month)',
		},

		// === Serper.dev ===
		{
			displayName: 'Serper API Key',
			name: 'serperApiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			description: 'API key from serper.dev (2,500 free queries)',
		},

		// === Exa ===
		{
			displayName: 'Exa API Key',
			name: 'exaApiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			description: 'API key from exa.ai for neural/semantic search',
		},

		// === Google Custom Search ===
		{
			displayName: 'Google CSE API Key',
			name: 'googleCseApiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			description: 'API key from Google Cloud Console (100 free/day)',
		},
		{
			displayName: 'Google CSE Search Engine ID',
			name: 'googleCseId',
			type: 'string',
			default: '',
			description: 'Custom Search Engine ID (cx) from programmablesearchengine.google.com',
		},

		// === Brave Search ===
		{
			displayName: 'Brave Search API Key',
			name: 'braveApiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			description: 'API key from brave.com/search/api (free tier available)',
		},

		// === SerpApi ===
		{
			displayName: 'SerpApi API Key',
			name: 'serpApiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			description: 'API key from serpapi.com (100 free searches/month)',
		},

		// === SearchApi.io ===
		{
			displayName: 'SearchApi API Key',
			name: 'searchApiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			description: 'API key from searchapi.io for real-time Google SERP data',
		},

		// === DuckDuckGo ===
		{
			displayName: 'Enable DuckDuckGo',
			name: 'enableDuckDuckGo',
			type: 'boolean',
			default: true,
			description: 'Whether to enable DuckDuckGo as last-resort fallback (no API key needed)',
		},
	];
}
