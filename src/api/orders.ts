export interface Product {
  sku: string;
  name: string;
  // Prices in cents: 0.1 + 0.2 is not 0.3 in floating point.
  priceCents: number;
}

export const CATALOG: Product[] = [
  { sku: 'tea', name: 'Green tea', priceCents: 450 },
  { sku: 'mug', name: 'Mug', priceCents: 1200 },
  { sku: 'honey', name: 'Honey', priceCents: 825 },
];

export interface OrderPayload {
  items: Array<{ sku: string; quantity: number }>;
}

let nextId = 501;

// Tests replace `ordersApi.placeOrder` with vi.spyOn, so always call it through the object.
export const ordersApi = {
  async placeOrder(order: OrderPayload): Promise<{ id: string }> {
    await new Promise((resolve) => setTimeout(resolve, 300));
    void order;
    return { id: String(nextId++) };
  },
};
