import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Cart } from '../types';
import { cartService } from '../services/api';

export const CURRENT_USER_ID = 'user123';

interface CartContextValue {
  itemCount: number;
  /** Update the badge from a cart object already returned by the API. */
  syncFromCart: (cart: Cart | null | undefined) => void;
  /** Re-fetch the cart from the API and update the badge. */
  refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

const countItems = (cart: Cart | null | undefined): number =>
  cart?.items?.reduce((total, item) => total + (item.quantity || 0), 0) ?? 0;

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [itemCount, setItemCount] = useState(0);

  const syncFromCart = useCallback((cart: Cart | null | undefined) => {
    setItemCount(countItems(cart));
  }, []);

  const refreshCart = useCallback(async () => {
    try {
      const cart = await cartService.get(CURRENT_USER_ID);
      setItemCount(countItems(cart));
    } catch (err) {
      console.error('Error refreshing cart count:', err);
    }
  }, []);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const value = useMemo(
    () => ({ itemCount, syncFromCart, refreshCart }),
    [itemCount, syncFromCart, refreshCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = (): CartContextValue => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
