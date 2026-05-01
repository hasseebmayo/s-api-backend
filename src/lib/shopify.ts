import "@shopify/shopify-api/adapters/node";
import { ApiVersion, shopifyApi } from "@shopify/shopify-api";
import env from "~/env";

export type StoreKey = "store1" | "store2";

function parseScopes(scopeText: string): string[] {
  return scopeText
    .split(",")
    .map((scope) => scope.trim())
    .filter(Boolean);
}

function createShopifyClient(config: {
  apiKey: string;
  apiSecretKey: string;
  adminApiAccessToken: string;
  shopDomain: string;
}) {
  return shopifyApi({
    apiKey: config.apiKey,
    apiSecretKey: config.apiSecretKey,
    adminApiAccessToken: config.adminApiAccessToken,
    hostName: config.shopDomain,
    apiVersion: ApiVersion.January26,
    scopes: parseScopes(env.SHOPIFY_SCOPE),
    isCustomStoreApp: true,
    isEmbeddedApp: false,
  });
}

export const shopifyStore1 = createShopifyClient({
  apiKey: env.SHOPIFY_1_CLIENT_KEY,
  apiSecretKey: env.SHOPIFY_1_SECRET_KEY,
  adminApiAccessToken: env.SHOPIFY_1_ACCESS_TOKEN,
  shopDomain: env.SHOPIFY_1_DOMAIN,
});

export const shopifyStore2 = createShopifyClient({
  apiKey: env.SHOPIFY_2_CLIENT_KEY,
  apiSecretKey: env.SHOPIFY_2_SECRET_KEY,
  adminApiAccessToken: env.SHOPIFY_2_ACCESS_TOKEN,
  shopDomain: env.SHOPIFY_2_DOMAIN,
});

export function getStoreDomain(store: StoreKey) {
  return store === "store1" ? env.SHOPIFY_1_DOMAIN : env.SHOPIFY_2_DOMAIN;
}

export function getStoreKeyByDomain(domain: string): StoreKey {
  if (domain === env.SHOPIFY_1_DOMAIN) {
    return "store1";
  }

  if (domain === env.SHOPIFY_2_DOMAIN) {
    return "store2";
  }

  throw new Error(`Unknown Shopify domain: ${domain}`);
}

export function getShopifyInstance(store: StoreKey) {
  return store === "store1" ? shopifyStore1 : shopifyStore2;
}

export function getShopifySession(store: StoreKey) {
  const instance = getShopifyInstance(store);
  const domain = getStoreDomain(store);

  return instance.session.customAppSession(domain);
}
