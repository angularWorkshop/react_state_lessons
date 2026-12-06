import { useState, type FormEvent, type ReactElement } from 'react';

import { appReset } from '../../app/actions';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { categoryAdded, categoryRemoved } from '../categories/categories-slice';
import { categoryFilterChanged } from '../filters/filters-slice';
import { selectCategories, selectCategoryFilter, selectVisibleExpenses, selectVisibleTotal } from './expenses-selectors';
import { expenseAdded, expenseRemoved } from './expenses-slice';

export function ExpensesPage(): ReactElement {
  const dispatch = useAppDispatch();
  const categories = useAppSelector(selectCategories);
  const filter = useAppSelector(selectCategoryFilter);
  const expenses = useAppSelector(selectVisibleExpenses);
  const total = useAppSelector(selectVisibleTotal);

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [newCategory, setNewCategory] = useState('');

  const categoryName = (id: string | null) =>
    categories.find((category) => category.id === id)?.name ?? 'Uncategorized';

  function handleExpense(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    dispatch(expenseAdded({ title, amount: Number(amount), categoryId: categoryId || null }));
    setTitle('');
    setAmount('');
  }

  function handleCategory(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    dispatch(categoryAdded(newCategory));
    setNewCategory('');
  }

  return (
    <section>
      <form className="row" aria-label="New expense" onSubmit={handleExpense}>
        <input aria-label="Title" value={title} onChange={(event) => setTitle(event.target.value)} />
        <input aria-label="Amount" inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} />
        <select aria-label="Category" value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
          <option value="">Uncategorized</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        <button type="submit">Add expense</button>
      </form>

      <div className="row">
        <select aria-label="Show" value={filter} onChange={(event) => dispatch(categoryFilterChanged(event.target.value))}>
          <option value="all">All categories</option>
          <option value="uncategorized">Uncategorized</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        <strong>Total: {total.toFixed(2)}</strong>
      </div>

      <ul aria-label="Expenses">
        {expenses.map((expense) => (
          <li key={expense.id} className="row">
            <span>{expense.title}</span>
            <span className="muted">{categoryName(expense.categoryId)}</span>
            <span>{expense.amount.toFixed(2)}</span>
            <button type="button" aria-label={`Remove ${expense.title}`} onClick={() => dispatch(expenseRemoved(expense.id))}>
              ×
            </button>
          </li>
        ))}
      </ul>

      <h2>Categories</h2>
      <form className="row" aria-label="New category" onSubmit={handleCategory}>
        <input aria-label="Category name" value={newCategory} onChange={(event) => setNewCategory(event.target.value)} />
        <button type="submit">Add category</button>
      </form>
      <ul aria-label="Categories">
        {categories.map((category) => (
          <li key={category.id} className="row">
            <span>{category.name}</span>
            <button type="button" aria-label={`Delete ${category.name}`} onClick={() => dispatch(categoryRemoved(category.id))}>
              ×
            </button>
          </li>
        ))}
      </ul>

      <button type="button" onClick={() => dispatch(appReset())}>
        Reset everything
      </button>
    </section>
  );
}
