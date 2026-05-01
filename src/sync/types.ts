export type OrderLineItemSyncInput = {
  lineItemId?: string;
  productId?: string;
  variantId?: string;
  sku?: string;
  quantity: number;
};

export type InitialSyncJobData = {
  initiatedBy?: string;
  force?: boolean;
};

export type OrderFulfilledSyncJobData = {
  sourceStoreDomain: string;
  sourceOrderId: string;
  sourceOrderName?: string;
  fulfilledAt?: string;
  lineItems: OrderLineItemSyncInput[];
};
