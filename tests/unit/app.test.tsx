import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { memo, type ReactElement } from 'react';

import { jotaiCart } from '../../src/adapters/jotai-cart';
import { reduxCart } from '../../src/adapters/redux-cart';
import { zustandCart } from '../../src/adapters/zustand-cart';
import { App } from '../../src/App';
import {
  CartRoot,
  useCartActions,
  useCartIds,
  useCartLine,
  useCartSummary,
  usePromo,
  type CartAdapter,
} from '../../src/cart/contract';
import { MAX_QTY, PRODUCTS, type CartActions, type CartLine } from '../../src/cart/model';

const [TEA, MUG, KETTLE, FILTERS] = PRODUCTS as [
  (typeof PRODUCTS)[number],
  (typeof PRODUCTS)[number],
  (typeof PRODUCTS)[number],
  (typeof PRODUCTS)[number],
];
const line = (product: (typeof PRODUCTS)[number], qty: number): CartLine => ({ ...product, qty });

/**
 * Mounts small probe components inside one cart. Every probe uses one hook from the contract
 * and counts its own renders, so a too-wide subscription shows up as an extra render.
 */
function setup(adapter: CartAdapter, initialLines?: CartLine[]) {
  const renders = { actions: 0, ids: 0, summary: 0, promo: 0, rows: {} as Record<string, number> };
  const actionRefs = new Set<CartActions>();
  let actions: CartActions | undefined;

  function ActionsOnly(): null {
    renders.actions += 1;
    actions = useCartActions();
    return null;
  }

  const Row = memo(function Row({ id }: { id: string }): ReactElement {
    renders.rows[id] = (renders.rows[id] ?? 0) + 1;
    const cartLine = useCartLine(id);
    return <li>{cartLine ? `${cartLine.name} x${cartLine.qty}` : 'missing'}</li>;
  });

  function Ids(): ReactElement {
    renders.ids += 1;
    const ids = useCartIds();
    return (
      <ul aria-label="lines">
        {ids.map((id) => (
          <Row key={id} id={id} />
        ))}
      </ul>
    );
  }

  function Summary(): ReactElement {
    renders.summary += 1;
    const summary = useCartSummary();
    // This component re-renders often: every render must get the same actions object.
    actionRefs.add(useCartActions());
    return <output aria-label="summary">{`${summary.count}|${summary.subtotal}|${summary.discount}|${summary.total}`}</output>;
  }

  function Promo(): ReactElement {
    renders.promo += 1;
    const promo = usePromo();
    return <output aria-label="promo">{`${promo.code ?? '-'}|${promo.error ?? '-'}`}</output>;
  }

  const { container } = render(
    <CartRoot adapter={adapter} initialLines={initialLines}>
      <ActionsOnly />
      <Ids />
      <Summary />
      <Promo />
    </CartRoot>,
  );
  const view = within(container);

  return {
    renders,
    actionRefs,
    run: (fn: (cart: CartActions) => void) => act(() => fn(actions!)),
    lines: () =>
      Array.from(view.getByRole('list', { name: 'lines' }).querySelectorAll('li')).map((item) => item.textContent),
    summary: () => view.getByRole('status', { name: 'summary' }).textContent,
    promo: () => view.getByRole('status', { name: 'promo' }).textContent,
  };
}

describe.each([zustandCart, reduxCart, jotaiCart].map((adapter) => [adapter.name, adapter] as const))(
  '%s adapter',
  (_name, adapter) => {
    it('adds, merges, caps and clamps lines; every provider owns its own store', () => {
      const cart = setup(adapter);
      cart.run((c) => {
        c.add(TEA);
        c.add(MUG);
        c.add(TEA);
      });
      expect(cart.lines()).toEqual(['Green tea x2', 'Mug x1']);
      expect(cart.summary()).toBe('3|42|0|42');

      cart.run((c) => {
        for (let i = 0; i < MAX_QTY + 3; i += 1) c.add(MUG);
      });
      expect(cart.lines()).toEqual(['Green tea x2', `Mug x${MAX_QTY}`]);

      cart.run((c) => c.setQty('tea', 3.7));
      expect(cart.lines()).toEqual(['Green tea x3', `Mug x${MAX_QTY}`]);
      cart.run((c) => c.setQty('tea', Number.NaN));
      cart.run((c) => c.setQty('mug', 99));
      expect(cart.lines()).toEqual(['Green tea x3', `Mug x${MAX_QTY}`]);

      cart.run((c) => c.setQty('tea', -2));
      cart.run((c) => c.remove('unknown'));
      expect(cart.lines()).toEqual([`Mug x${MAX_QTY}`]);
      cart.run((c) => c.remove('mug'));
      expect(cart.lines()).toEqual([]);
      expect(cart.summary()).toBe('0|0|0|0');

      // A second cart of the same adapter starts from its own initial lines and is not affected.
      const other = setup(adapter, [line(KETTLE, 2)]);
      expect(other.summary()).toBe('2|90|0|90');
      cart.run((c) => c.add(TEA));
      expect(other.lines()).toEqual(['Kettle x2']);
      expect(cart.lines()).toEqual(['Green tea x1']);
    });

    it('applies promo codes: normalized input, errors keep the applied code, the discount follows the subtotal', () => {
      const cart = setup(adapter, [line(TEA, 1)]);

      cart.run((c) => c.applyPromo('  save10 '));
      expect(cart.promo()).toBe('SAVE10|-');
      expect(cart.summary()).toBe('1|12|1.2|10.8');

      cart.run((c) => c.applyPromo('bogus'));
      expect(cart.promo()).toBe('SAVE10|Unknown code BOGUS');
      cart.run((c) => c.applyPromo('minus15'));
      expect(cart.promo()).toBe('SAVE10|MINUS15 needs a subtotal of $50');
      cart.run((c) => c.applyPromo('   '));
      expect(cart.promo()).toBe('SAVE10|Enter a promo code');

      cart.run((c) => c.add(KETTLE));
      cart.run((c) => c.applyPromo('MINUS15'));
      expect(cart.promo()).toBe('MINUS15|-');
      expect(cart.summary()).toBe('2|57|15|42');

      // Below the minimum the code stays applied but gives nothing, and comes back on its own.
      cart.run((c) => c.remove('kettle'));
      expect(cart.promo()).toBe('MINUS15|-');
      expect(cart.summary()).toBe('1|12|0|12');
      cart.run((c) => c.add(KETTLE));
      expect(cart.summary()).toBe('2|57|15|42');

      cart.run((c) => c.removePromo());
      expect(cart.promo()).toBe('-|-');
      cart.run((c) => {
        c.applyPromo('save10');
        c.clear();
      });
      expect(cart.promo()).toBe('-|-');
      expect(cart.lines()).toEqual([]);
    });

    it('keeps the actions object stable and re-renders nobody on calls that change nothing', () => {
      const cart = setup(adapter, [line(TEA, 1), line(FILTERS, MAX_QTY)]);
      const mounted = { ...cart.renders, rows: { ...cart.renders.rows } };

      cart.run((c) => {
        c.setQty('tea', 1);
        c.setQty('unknown', 3);
        c.remove('unknown');
        c.add(FILTERS);
        c.removePromo();
      });
      expect(cart.renders).toEqual(mounted);

      cart.run((c) => c.add(MUG));
      cart.run((c) => c.applyPromo('save10'));
      cart.run((c) => c.setQty('tea', 4));
      expect(cart.renders.summary).toBeGreaterThan(mounted.summary);
      expect(cart.renders.actions).toBe(1);
      expect(cart.actionRefs.size).toBe(1);
    });

    it('subscribes narrowly: a row, the id list, the summary and the promo update independently', () => {
      const cart = setup(adapter, [line(TEA, 1), line(MUG, 1)]);
      const before = () => ({ ...cart.renders, rows: { ...cart.renders.rows } });

      let start = before();
      cart.run((c) => c.setQty('tea', 3));
      expect(cart.renders.rows.tea).toBe(start.rows.tea! + 1);
      expect(cart.renders.rows.mug).toBe(start.rows.mug);
      expect(cart.renders.ids).toBe(start.ids);
      expect(cart.renders.promo).toBe(start.promo);
      expect(cart.renders.summary).toBe(start.summary + 1);

      start = before();
      cart.run((c) => c.applyPromo('bogus'));
      expect(cart.renders.promo).toBe(start.promo + 1);
      expect(cart.renders.summary).toBe(start.summary);
      cart.run((c) => c.applyPromo('bogus'));
      expect(cart.renders.promo).toBe(start.promo + 1);

      start = before();
      cart.run((c) => c.add(KETTLE));
      expect(cart.renders.ids).toBe(start.ids + 1);
      expect(cart.renders.rows).toMatchObject({ tea: start.rows.tea, mug: start.rows.mug });
      expect(cart.lines()).toEqual(['Green tea x3', 'Mug x1', 'Kettle x1']);
    });
  },
);

describe('App', () => {
  it('renders the same cart UI on all three libraries, each with its own state', () => {
    render(<App />);

    for (const name of ['Zustand', 'Redux Toolkit', 'Jotai']) {
      const section = within(screen.getByRole('region', { name }));
      expect(section.getByText('Cart is empty')).toBeInTheDocument();

      fireEvent.click(section.getByRole('button', { name: 'Add Kettle' }));
      fireEvent.click(section.getByRole('button', { name: 'Add Green tea' }));
      fireEvent.change(section.getByRole('spinbutton', { name: 'Quantity of Green tea' }), { target: { value: '2' } });
      expect(section.getByTestId('subtotal')).toHaveTextContent('$69.00');

      fireEvent.change(section.getByRole('textbox', { name: 'Promo code' }), { target: { value: 'minus15' } });
      fireEvent.click(section.getByRole('button', { name: 'Apply' }));
      expect(section.getByText('Applied: MINUS15')).toBeInTheDocument();
      expect(section.getByTestId('total')).toHaveTextContent('$54.00');

      fireEvent.click(section.getByRole('button', { name: 'Remove Kettle' }));
      expect(section.getByText('MINUS15 needs a subtotal of $50')).toBeInTheDocument();
      expect(section.getByTestId('discount')).toHaveTextContent('$0.00');

      fireEvent.click(section.getByRole('button', { name: 'Clear cart' }));
      expect(section.getByText('Cart is empty')).toBeInTheDocument();
      fireEvent.click(section.getByRole('button', { name: 'Add Mug' }));
    }

    // Every section added one mug at the end and nothing leaked between libraries.
    for (const name of ['Zustand', 'Redux Toolkit', 'Jotai']) {
      expect(within(screen.getByRole('region', { name })).getByTestId('count')).toHaveTextContent('1');
    }
  });
});

describe('Source checks', () => {
  const read = (file: string) => readFileSync(resolve(process.cwd(), 'src/adapters', file), 'utf8');

  it('each adapter uses the idiomatic tools of its library and a store per provider', () => {
    const zustand = read('zustand-cart.tsx');
    expect(zustand).toMatch(/\bcreateStore\b/);
    expect(zustand).not.toMatch(/\bcreate\s*[<(]/);
    expect(zustand).toMatch(/import\s*\{\s*useShallow\s*\}\s*from\s*['"]zustand\/react\/shallow['"]/);

    const redux = read('redux-cart.tsx');
    const toolkitImport = /import\s*\{([^}]*)\}\s*from\s*['"]@reduxjs\/toolkit['"]/.exec(redux)?.[1] ?? '';
    for (const api of ['createSlice', 'configureStore', 'createSelector']) {
      expect(toolkitImport).toMatch(new RegExp(`\\b${api}\\b`));
    }

    const jotai = read('jotai-cart.tsx');
    expect(jotai).toMatch(/\bcreateStore\b/);
    expect(jotai).toMatch(/<Provider\b/);
    expect(jotai).not.toMatch(/getDefaultStore/);

    for (const file of ['zustand-cart.tsx', 'redux-cart.tsx', 'jotai-cart.tsx']) {
      expect(read(file)).not.toMatch(/from ['"]\.\/(zustand|redux|jotai)-cart['"]/);
      expect(read(file)).not.toMatch(/cart-view/);
    }
  });
});
