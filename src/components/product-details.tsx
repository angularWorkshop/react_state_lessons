import { useQuery } from '@tanstack/react-query';
import type { ReactElement } from 'react';

import { productKeys } from '../api/product-keys';
import { productsApi } from '../api/products';

interface ProductDetailsProps {
  productId: number;
}

export function ProductDetails({ productId }: ProductDetailsProps): ReactElement {
  const { data, isPending, isError } = useQuery({
    // TODO: one cache entry per product (productKeys.detail), fresh for a minute.
    queryKey: productKeys.details(),
    queryFn: () => productsApi.detail(productId),
  });

  if (isPending) return <p>Loading product…</p>;
  if (isError) return <p className="error">Product not found</p>;

  return (
    <article aria-label="Product details">
      <h2>{data.name}</h2>
      <p>${data.price}</p>
    </article>
  );
}
