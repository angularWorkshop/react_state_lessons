import { useState, type ReactElement } from 'react';

import { ProductCatalog } from './product-catalog';
import { ProductDetails } from './product-details';

export function ProductsPage(): ReactElement {
  const [selectedId, setSelectedId] = useState<number | null>(null);

  return (
    <>
      <ProductCatalog onSelect={setSelectedId} />
      {selectedId === null ? <p className="muted">Pick a product</p> : <ProductDetails productId={selectedId} />}
    </>
  );
}
