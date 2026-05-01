import env from "~/env";
import {
  getShopifyInstance,
  getShopifySession,
  type StoreKey,
} from "~/lib/shopify";

function normalizeGid(type: "ProductVariant" | "Location", id: string) {
  if (id.startsWith("gid://")) {
    return id;
  }

  return `gid://shopify/${type}/${id}`;
}

function getLocationId(store: StoreKey) {
  const raw =
    store === "store1" ? env.SHOPIFY_1_LOCATION_ID : env.SHOPIFY_2_LOCATION_ID;

  if (!raw) {
    throw new Error(
      `Missing location id for ${store}. Set SHOPIFY_${store === "store1" ? "1" : "2"}_LOCATION_ID`,
    );
  }

  return normalizeGid("Location", raw);
}

function normalizeVariantId(variantId: string) {
  return normalizeGid("ProductVariant", variantId);
}

async function requestGraphql<T = any>(
  store: StoreKey,
  query: string,
  variables?: Record<string, unknown>,
): Promise<T> {
  const shopify = getShopifyInstance(store);
  const session = getShopifySession(store);
  const client = new shopify.clients.Graphql({ session });

  const response = await client.request<T>(query, { variables });
  return response.data as T;
}

export async function getVariantAvailableQuantity(
  store: StoreKey,
  variantId: string,
) {
  const normalizedVariantId = normalizeVariantId(variantId);
  const locationId = getLocationId(store);

  const data = await requestGraphql<{
    productVariant: {
      inventoryItem: {
        id: string;
        inventoryLevels: {
          edges: Array<{
            node: {
              location: { id: string };
              quantities: Array<{ name: string; quantity: number }>;
            };
          }>;
        };
      } | null;
    } | null;
  }>(
    store,
    `
      query VariantInventory($variantId: ID!) {
        productVariant(id: $variantId) {
          inventoryItem {
            id
            inventoryLevels(first: 20) {
              edges {
                node {
                  location {
                    id
                  }
                  quantities(names: ["available"]) {
                    name
                    quantity
                  }
                }
              }
            }
          }
        }
      }
    `,
    { variantId: normalizedVariantId },
  );

  const levels = data.productVariant?.inventoryItem?.inventoryLevels?.edges ?? [];
  const level = levels.find((edge) => edge.node.location.id === locationId);
  const quantity = level?.node.quantities.find((q) => q.name === "available")?.quantity;

  return {
    available: quantity ?? 0,
    inventoryItemId: data.productVariant?.inventoryItem?.id,
  };
}

export async function adjustVariantQuantityByDelta(
  store: StoreKey,
  variantId: string,
  delta: number,
) {
  const locationId = getLocationId(store);
  const { inventoryItemId } = await getVariantAvailableQuantity(store, variantId);

  if (!inventoryItemId) {
    throw new Error(`Inventory item not found for variant ${variantId} on ${store}`);
  }

  const data = await requestGraphql<{
    inventoryAdjustQuantities: {
      userErrors: Array<{ message: string }>;
    };
  }>(
    store,
    `
      mutation AdjustInventory($input: InventoryAdjustQuantitiesInput!) {
        inventoryAdjustQuantities(input: $input) {
          userErrors {
            message
          }
        }
      }
    `,
    {
      input: {
        reason: "correction",
        name: "available",
        changes: [
          {
            delta,
            inventoryItemId,
            locationId,
          },
        ],
      },
    },
  );

  if (data.inventoryAdjustQuantities.userErrors.length > 0) {
    const message = data.inventoryAdjustQuantities.userErrors
      .map((error) => error.message)
      .join(", ");

    throw new Error(message);
  }
}
