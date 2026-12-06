import { memo, useState, type FormEvent, type ReactElement } from 'react';

import { useCartActions, useCartIds, useCartLine, useCartSummary, usePromo } from './contract';
import { formatMoney, MAX_QTY, PRODUCTS, promoError } from './model';

function ProductPicker(): ReactElement {
  const { add } = useCartActions();
  return (
    <div className="row">
      {PRODUCTS.map((product) => (
        <button key={product.id} type="button" onClick={() => add(product)}>
          Add {product.name}
        </button>
      ))}
    </div>
  );
}

// memo: a row re-renders only when its own line changes, not when the list of ids does.
const CartRow = memo(function CartRow({ id }: { id: string }): ReactElement | null {
  const line = useCartLine(id);
  const { setQty, remove } = useCartActions();
  if (!line) return null;

  return (
    <li>
      {line.name}{' '}
      <input
        type="number"
        min={0}
        max={MAX_QTY}
        aria-label={`Quantity of ${line.name}`}
        value={line.qty}
        onChange={(event) => {
          // An empty field is "still typing", not "remove the line".
          if (event.target.value !== '') setQty(id, Number(event.target.value));
        }}
      />{' '}
      {formatMoney(line.price * line.qty)}{' '}
      <button type="button" onClick={() => remove(id)}>
        Remove {line.name}
      </button>
    </li>
  );
});

function CartLines(): ReactElement {
  const ids = useCartIds();
  if (ids.length === 0) return <p>Cart is empty</p>;
  return (
    <ul aria-label="Cart lines">
      {ids.map((id) => (
        <CartRow key={id} id={id} />
      ))}
    </ul>
  );
}

function PromoBox(): ReactElement {
  const [input, setInput] = useState('');
  const { code, error } = usePromo();
  const { subtotal } = useCartSummary();
  const { applyPromo, removePromo } = useCartActions();
  const inactiveReason = code ? promoError(code, subtotal) : null;

  function submit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    applyPromo(input);
  }

  return (
    <form className="row" onSubmit={submit}>
      <input aria-label="Promo code" value={input} onChange={(event) => setInput(event.target.value)} />
      <button type="submit">Apply</button>
      {code ? (
        <span>
          Applied: {code}{' '}
          <button type="button" onClick={removePromo}>
            Remove code
          </button>
        </span>
      ) : null}
      {inactiveReason ? <span className="muted">{inactiveReason}</span> : null}
      {error ? (
        <span role="alert" className="error">
          {error}
        </span>
      ) : null}
    </form>
  );
}

function SummaryBox(): ReactElement {
  const summary = useCartSummary();
  return (
    <dl>
      <dt>Items</dt>
      <dd data-testid="count">{summary.count}</dd>
      <dt>Subtotal</dt>
      <dd data-testid="subtotal">{formatMoney(summary.subtotal)}</dd>
      <dt>Discount</dt>
      <dd data-testid="discount">{formatMoney(summary.discount)}</dd>
      <dt>Total</dt>
      <dd data-testid="total">{formatMoney(summary.total)}</dd>
    </dl>
  );
}

function ClearButton(): ReactElement {
  const { clear } = useCartActions();
  return (
    <button type="button" onClick={clear}>
      Clear cart
    </button>
  );
}

export function CartView(): ReactElement {
  return (
    <div>
      <ProductPicker />
      <CartLines />
      <PromoBox />
      <SummaryBox />
      <ClearButton />
    </div>
  );
}
