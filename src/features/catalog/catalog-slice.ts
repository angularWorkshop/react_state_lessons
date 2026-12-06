import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface Product {
  id: string;
  title: string;
  category: string;
  price: number;
  inStock: boolean;
}

export const PRODUCTS: Product[] = [
  { id: 'p1', title: 'Mechanical keyboard', category: 'keyboards', price: 120, inStock: true },
  { id: 'p2', title: 'Wireless mouse', category: 'mice', price: 35, inStock: true },
  { id: 'p3', title: 'USB-C cable', category: 'cables', price: 9, inStock: true },
  { id: 'p4', title: 'Gaming mouse', category: 'mice', price: 60, inStock: false },
  { id: 'p5', title: 'Low-profile keyboard', category: 'keyboards', price: 95, inStock: true },
  { id: 'p6', title: 'HDMI cable', category: 'cables', price: 12, inStock: true },
];

export interface CatalogState {
  products: Product[];
  search: string;
  category: string;
  sortByPrice: boolean;
}

const initialState: CatalogState = { products: PRODUCTS, search: '', category: 'all', sortByPrice: false };

export const catalogSlice = createSlice({
  name: 'catalog',
  initialState,
  reducers: {
    searchChanged(state, action: PayloadAction<string>) {
      state.search = action.payload;
    },
    categorySelected(state, action: PayloadAction<string>) {
      state.category = action.payload;
    },
    sortToggled(state) {
      state.sortByPrice = !state.sortByPrice;
    },
    stockChanged(state, action: PayloadAction<{ id: string; inStock: boolean }>) {
      const product = state.products.find((item) => item.id === action.payload.id);
      if (product) product.inStock = action.payload.inStock;
    },
  },
});

export const { searchChanged, categorySelected, sortToggled, stockChanged } = catalogSlice.actions;
