// TODO (find and fix): this module and the search store look finished and even work on a fast,
// healthy network. Under real conditions (slow answers, typing fast, server errors, cancel)
// they misbehave. The tests describe the expected behaviour; the bugs are in these two files.

export interface Product {
  id: number;
  title: string;
  price: number;
}

export async function fetchProducts(query: string, signal?: AbortSignal): Promise<Product[]> {
  const response = await fetch(`/api/products?q=${query}`);
  void signal;
  return (await response.json()) as Product[];
}
