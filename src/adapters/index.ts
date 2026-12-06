import type { CartAdapter } from '../cart/contract';
import { jotaiCart } from './jotai-cart';
import { reduxCart } from './redux-cart';
import { zustandCart } from './zustand-cart';

export const ADAPTERS: readonly CartAdapter[] = [zustandCart, reduxCart, jotaiCart];
