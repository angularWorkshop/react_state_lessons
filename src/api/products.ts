export interface Product {
  id: number;
  title: string;
  price: number;
}

export async function fetchProducts(query: string, signal?: AbortSignal): Promise<Product[]> {
  // encodeURIComponent: "usb c & hdmi" must stay one parameter, not two.
  const response = await fetch(`/api/products?q=${encodeURIComponent(query)}`, { signal });
  // fetch resolves on 404 and 500 too; only network failures reject.
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }
  return (await response.json()) as Product[];
}
