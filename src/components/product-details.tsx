import { useQuery } from '@tanstack/react-query';
import type { ReactElement } from 'react';

import { productKeys } from '../api/product-keys';
import { productsApi } from '../api/products';

interface ProductDetailsProps {
  productId: number;
}

export function ProductDetails({ productId }: ProductDetailsProps): ReactElement {
  const { data, isPending, isError } = useQuery({
    queryKey: productKeys.detail(productId),
    queryFn: () => productsApi.detail(productId),
    staleTime: 60_000,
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
