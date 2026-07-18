"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DuckDuckGoProvider = exports.SearchApiProvider = exports.SerpApiProvider = exports.BraveProvider = exports.GoogleCseProvider = exports.ExaProvider = exports.SerperProvider = exports.TavilyProvider = void 0;
exports.getProvider = getProvider;
exports.getProviderNames = getProviderNames;
const tavily_1 = require("./tavily");
Object.defineProperty(exports, "TavilyProvider", { enumerable: true, get: function () { return tavily_1.TavilyProvider; } });
const serper_1 = require("./serper");
Object.defineProperty(exports, "SerperProvider", { enumerable: true, get: function () { return serper_1.SerperProvider; } });
const exa_1 = require("./exa");
Object.defineProperty(exports, "ExaProvider", { enumerable: true, get: function () { return exa_1.ExaProvider; } });
const googleCse_1 = require("./googleCse");
Object.defineProperty(exports, "GoogleCseProvider", { enumerable: true, get: function () { return googleCse_1.GoogleCseProvider; } });
const brave_1 = require("./brave");
Object.defineProperty(exports, "BraveProvider", { enumerable: true, get: function () { return brave_1.BraveProvider; } });
const serpapi_1 = require("./serpapi");
Object.defineProperty(exports, "SerpApiProvider", { enumerable: true, get: function () { return serpapi_1.SerpApiProvider; } });
const searchapi_1 = require("./searchapi");
Object.defineProperty(exports, "SearchApiProvider", { enumerable: true, get: function () { return searchapi_1.SearchApiProvider; } });
const duckduckgo_1 = require("./duckduckgo");
Object.defineProperty(exports, "DuckDuckGoProvider", { enumerable: true, get: function () { return duckduckgo_1.DuckDuckGoProvider; } });
const providers = {
    tavily: new tavily_1.TavilyProvider(),
    serper: new serper_1.SerperProvider(),
    exa: new exa_1.ExaProvider(),
    googleCse: new googleCse_1.GoogleCseProvider(),
    brave: new brave_1.BraveProvider(),
    serpapi: new serpapi_1.SerpApiProvider(),
    searchapi: new searchapi_1.SearchApiProvider(),
    duckduckgo: new duckduckgo_1.DuckDuckGoProvider(),
};
function getProvider(name) {
    return providers[name];
}
function getProviderNames() {
    return Object.keys(providers);
}
//# sourceMappingURL=index.js.map