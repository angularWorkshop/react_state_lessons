import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';

import { ordersApi } from '../../src/api/orders';
import { App } from '../../src/App';
import { renderCounts, resetRenderCounts } from '../../src/lib/render-count';
import { orderSchema } from '../../src/order/schema';

const issues = (value: unknown) =>
  (orderSchema.safeParse(value).error?.issues ?? []).map((issue) => [issue.path.join('.'), issue.message]);

const product = (n: number) => screen.getByRole('combobox', { name: `Product ${n}` });
const quantity = (n: number) => screen.getByRole('spinbutton', { name: `Quantity ${n}` });
const button = (name: string) => screen.getByRole('button', { name });
const total = () => screen.getByTestId('order-total');

function setRow(n: number, sku: string, qty: string): void {
  fireEvent.change(product(n), { target: { value: sku } });
  fireEvent.change(quantity(n), { target: { value: qty } });
}

function rows(): Array<[string, string]> {
  return screen
    .queryAllByRole('combobox', { name: /^Product \d+$/ })
    .map((select, index) => [(select as HTMLSelectElement).value, (quantity(index + 1) as HTMLInputElement).value]);
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('orderSchema', () => {
  it('validates each row: product, whole quantity between 1 and 99', () => {
    expect(issues({ items: [{ sku: 'tea', quantity: 2 }] })).toEqual([]);
    expect(
      issues({
        items: [
          { sku: '', quantity: Number.NaN },
          { sku: 'mug', quantity: 0 },
          { sku: 'tea', quantity: 2.5 },
          { sku: 'honey', quantity: 100 },
        ],
      }),
    ).toEqual([
      ['items.0.sku', 'Choose a product'],
      ['items.0.quantity', 'Enter a quantity'],
      ['items.1.quantity', 'At least 1'],
      ['items.2.quantity', 'Whole numbers only'],
      ['items.3.quantity', 'At most 99'],
    ]);
  });

  it('validates the list as a whole: at least one row, no duplicate products', () => {
    expect(issues({ items: [] })).toEqual([['items', 'Add at least one item']]);
    expect(
      issues({
        items: [
          { sku: 'tea', quantity: 1 },
          { sku: 'tea', quantity: 2 },
        ],
      }),
    ).toEqual([['items', 'Each product can be added only once']]);
    // Rows without a product are not duplicates of each other.
    expect(issues({ items: [{ sku: '', quantity: 1 }, { sku: '', quantity: 1 }] }).map(([path]) => path)).toEqual([
      'items.0.sku',
      'items.1.sku',
    ]);
  });
});

describe('Order form', () => {
  it('starts with one empty row; "Add item" appends a row and focuses its product', () => {
    render(<App />);

    expect(rows()).toEqual([['', '1']]);
    expect(total()).toHaveTextContent('Total: $0.00');

    fireEvent.click(button('Add item'));

    expect(rows()).toEqual([
      ['', '1'],
      ['', '1'],
    ]);
    expect(product(2)).toHaveFocus();
  });

  it('removing a row keeps the other rows with their own values (key = field.id)', () => {
    render(<App />);
    fireEvent.click(button('Add item'));
    fireEvent.click(button('Add item'));
    setRow(1, 'tea', '2');
    setRow(2, 'mug', '3');
    setRow(3, 'honey', '4');
    quantity(3).focus();

    fireEvent.click(button('Remove item 1'));

    expect(rows()).toEqual([
      ['mug', '3'],
      ['honey', '4'],
    ]);
    // The DOM node moved together with its row: focus stays in the honey row.
    expect(quantity(2)).toHaveFocus();
  });

  it('moves rows up and down; the edge buttons are disabled', () => {
    render(<App />);
    fireEvent.click(button('Add item'));
    fireEvent.click(button('Add item'));
    setRow(1, 'tea', '2');
    setRow(2, 'mug', '3');
    setRow(3, 'honey', '4');

    expect(button('Move item 1 up')).toBeDisabled();
    expect(button('Move item 3 down')).toBeDisabled();

    fireEvent.click(button('Move item 1 down'));
    expect(rows()).toEqual([
      ['mug', '3'],
      ['tea', '2'],
      ['honey', '4'],
    ]);

    fireEvent.click(button('Move item 3 up'));
    expect(rows()).toEqual([
      ['mug', '3'],
      ['honey', '4'],
      ['tea', '2'],
    ]);
  });

  it('an empty list shows "No items yet", blocks the submit and recovers after "Add item"', async () => {
    const api = vi.spyOn(ordersApi, 'placeOrder');
    render(<App />);

    fireEvent.click(button('Remove item 1'));
    expect(screen.getByText('No items yet')).toBeInTheDocument();

    fireEvent.click(button('Place order'));
    expect(await screen.findByRole('alert')).toHaveTextContent('Add at least one item');
    expect(api).not.toHaveBeenCalled();

    fireEvent.click(button('Add item'));
    await waitFor(() => expect(screen.queryByText('Add at least one item')).not.toBeInTheDocument());
  });

  it('shows the duplicate error for the list and row errors next to their rows', async () => {
    const api = vi.spyOn(ordersApi, 'placeOrder');
    render(<App />);
    fireEvent.click(button('Add item'));
    setRow(1, 'tea', '0');
    setRow(2, 'tea', '2');

    fireEvent.click(button('Place order'));

    expect(await screen.findByRole('alert')).toHaveTextContent('Each product can be added only once');
    expect(screen.getByText('At least 1')).toBeInTheDocument();
    expect(quantity(1)).toHaveAttribute('aria-invalid', 'true');
    expect(quantity(2)).not.toHaveAttribute('aria-invalid');
    expect(api).not.toHaveBeenCalled();
  });

  it('keeps the total up to date and counts an empty quantity as zero', () => {
    render(<App />);
    fireEvent.click(button('Add item'));
    setRow(1, 'tea', '3');
    setRow(2, 'honey', '2');
    expect(total()).toHaveTextContent('Total: $30.00');

    fireEvent.change(quantity(1), { target: { value: '' } });
    expect(total()).toHaveTextContent('Total: $16.50');

    fireEvent.click(button('Remove item 2'));
    expect(total()).toHaveTextContent('Total: $0.00');
  });

  it('typing re-renders only the total, not the whole form', () => {
    render(<App />);
    fireEvent.click(button('Add item'));
    resetRenderCounts();

    setRow(1, 'mug', '2');
    fireEvent.change(quantity(1), { target: { value: '5' } });
    setRow(2, 'tea', '1');

    expect(total()).toHaveTextContent('Total: $64.50');
    expect(renderCounts.OrderForm ?? 0).toBe(0);
    expect(renderCounts.OrderTotal).toBeGreaterThanOrEqual(4);
  });

  it('submits rows in their current order with numeric quantities, then resets to one empty row', async () => {
    const api = vi.spyOn(ordersApi, 'placeOrder').mockResolvedValue({ id: '42' });
    render(<App />);
    fireEvent.click(button('Add item'));
    setRow(1, 'tea', '2');
    setRow(2, 'mug', '1');
    fireEvent.click(button('Move item 2 up'));

    fireEvent.click(button('Place order'));

    expect(await screen.findByRole('status')).toHaveTextContent('Order #42 placed');
    expect(api).toHaveBeenCalledWith({
      items: [
        { sku: 'mug', quantity: 1 },
        { sku: 'tea', quantity: 2 },
      ],
    });
    await act(async () => {});
    expect(rows()).toEqual([['', '1']]);
    expect(total()).toHaveTextContent('Total: $0.00');
  });
});

describe('Source checks', () => {
  const read = (file: string) => readFileSync(resolve(process.cwd(), file), 'utf8');

  it('uses useFieldArray with field.id keys and useWatch in the total', () => {
    const form = read('src/components/order-form.tsx');
    expect(form).toMatch(/useFieldArray\(/);
    expect(form).toMatch(/zodResolver\(\s*orderSchema\s*\)/);
    expect(form).toMatch(/key=\{field\.id\}/);
    expect(form).not.toMatch(/\bwatch\(/);
    expect(form).toMatch(/useRenderCount\(['"]OrderForm['"]\)/);

    const totalSource = read('src/components/order-total.tsx');
    expect(totalSource).toMatch(/useWatch\(/);
    expect(totalSource).toMatch(/useRenderCount\(['"]OrderTotal['"]\)/);
  });
});
