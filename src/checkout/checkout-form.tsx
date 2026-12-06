import { useState, type FormEvent, type ReactElement } from 'react';

import { countRender } from '../debug/render-counter';
import {
  selectIsValid,
  selectTotal,
  useCheckout,
  useCheckoutActions,
  type CheckoutField,
} from './checkout-store';

// TODO: every component here takes the WHOLE state with `useCheckout((state) => state)`,
// so it re-renders on any change. Select only what the component renders:
//   - TextField: the value of its own field;
//   - PromoForm: promoCode, discount and promoError in one object compared with shallowEqual ('../lib/shallow');
//   - Summary: { total, isValid } in one object compared with shallowEqual.

const LABELS: Record<CheckoutField, string> = {
  name: 'Name',
  email: 'Email',
  address: 'Address',
};

export function TextField({ name }: { name: CheckoutField }): ReactElement {
  countRender(`field:${name}`);
  const state = useCheckout((state) => state);
  const { setField } = useCheckoutActions();

  return (
    <label className="row">
      <span>{LABELS[name]}</span>
      <input value={state[name]} onChange={(event) => setField(name, event.target.value)} />
    </label>
  );
}

export function PromoForm(): ReactElement {
  countRender('promo');
  const [draft, setDraft] = useState('');
  const { promoCode, discount, promoError } = useCheckout((state) => state);
  const { applyPromo } = useCheckoutActions();

  return (
    <div>
      <div className="row">
        <input aria-label="Promo code" value={draft} onChange={(event) => setDraft(event.target.value)} />
        <button type="button" onClick={() => applyPromo(draft)}>
          Apply
        </button>
      </div>
      {promoCode && (
        <p className="muted">
          Promo {promoCode}: -{discount}%
        </p>
      )}
      {promoError && (
        <p role="alert" className="error">
          {promoError}
        </p>
      )}
    </div>
  );
}

export function Summary(): ReactElement {
  countRender('summary');
  const state = useCheckout((state) => state);
  const total = selectTotal(state);
  const isValid = selectIsValid(state);

  return (
    <section data-testid="summary">
      <p>Total: ${total.toFixed(2)}</p>
      <p className="muted">{isValid ? 'Ready to pay' : 'Fill in name, email and address'}</p>
      <button type="submit" disabled={!isValid}>
        Pay
      </button>
    </section>
  );
}

export function ResetButton(): ReactElement {
  countRender('reset');
  const { reset } = useCheckoutActions();

  return (
    <button type="button" onClick={reset}>
      Reset
    </button>
  );
}

export function CheckoutForm(): ReactElement {
  const onSubmit = (event: FormEvent): void => {
    event.preventDefault();
  };

  return (
    <form onSubmit={onSubmit}>
      <TextField name="name" />
      <TextField name="email" />
      <TextField name="address" />
      <PromoForm />
      <Summary />
      <ResetButton />
    </form>
  );
}
