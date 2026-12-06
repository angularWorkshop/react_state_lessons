export interface User {
  name: string;
}

export interface SessionSlice {
  user: User | null;
  token: string | null;
  login: (name: string) => void;
  logout: () => void;
}

export interface CartItem {
  productId: string;
  qty: number;
}

export interface CartSlice {
  cart: CartItem[];
  addToCart: (productId: string) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
}

export type AppState = SessionSlice & CartSlice;
