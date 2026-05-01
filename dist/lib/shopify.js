"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.shopifyStore2 = exports.shopifyStore1 = void 0;
exports.getStoreDomain = getStoreDomain;
exports.getStoreKeyByDomain = getStoreKeyByDomain;
exports.getShopifyInstance = getShopifyInstance;
exports.getShopifySession = getShopifySession;
require("@shopify/shopify-api/adapters/node");
const shopify_api_1 = require("@shopify/shopify-api");
const env_1 = __importDefault(require("~/env"));
function parseScopes(scopeText) {
    return scopeText
        .split(",")
        .map((scope) => scope.trim())
        .filter(Boolean);
}
function createShopifyClient(config) {
    return (0, shopify_api_1.shopifyApi)({
        apiKey: config.apiKey,
        apiSecretKey: config.apiSecretKey,
        adminApiAccessToken: config.adminApiAccessToken,
        hostName: config.shopDomain,
        apiVersion: shopify_api_1.ApiVersion.January26,
        scopes: parseScopes(env_1.default.SHOPIFY_SCOPE),
        isCustomStoreApp: true,
        isEmbeddedApp: false,
    });
}
exports.shopifyStore1 = createShopifyClient({
    apiKey: env_1.default.SHOPIFY_1_CLIENT_KEY,
    apiSecretKey: env_1.default.SHOPIFY_1_SECRET_KEY,
    adminApiAccessToken: env_1.default.SHOPIFY_1_ACCESS_TOKEN,
    shopDomain: env_1.default.SHOPIFY_1_DOMAIN,
});
exports.shopifyStore2 = createShopifyClient({
    apiKey: env_1.default.SHOPIFY_2_CLIENT_KEY,
    apiSecretKey: env_1.default.SHOPIFY_2_SECRET_KEY,
    adminApiAccessToken: env_1.default.SHOPIFY_2_ACCESS_TOKEN,
    shopDomain: env_1.default.SHOPIFY_2_DOMAIN,
});
function getStoreDomain(store) {
    return store === "store1" ? env_1.default.SHOPIFY_1_DOMAIN : env_1.default.SHOPIFY_2_DOMAIN;
}
function getStoreKeyByDomain(domain) {
    if (domain === env_1.default.SHOPIFY_1_DOMAIN) {
        return "store1";
    }
    if (domain === env_1.default.SHOPIFY_2_DOMAIN) {
        return "store2";
    }
    throw new Error(`Unknown Shopify domain: ${domain}`);
}
function getShopifyInstance(store) {
    return store === "store1" ? exports.shopifyStore1 : exports.shopifyStore2;
}
function getShopifySession(store) {
    const instance = getShopifyInstance(store);
    const domain = getStoreDomain(store);
    return instance.session.customAppSession(domain);
}
