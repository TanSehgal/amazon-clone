import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiFetch } from '../api/api';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cart, setCart] = useState({ items: [], summary: { subtotal: 0, shipping: 0, total: 0, itemCount: 0 } });
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch('/cart');
      setCart(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = async (productId, quantity = 1) => {
    const data = await apiFetch('/cart/add', {
      method: 'POST',
      body: JSON.stringify({ productId, quantity })
    });
    setCart(data);
  };

  const updateQuantity = async (itemId, quantity) => {
    const data = await apiFetch(`/cart/items/${itemId}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity })
    });
    setCart(data);
  };

  const removeItem = async (itemId) => {
    const data = await apiFetch(`/cart/items/${itemId}`, {
      method: 'DELETE'
    });
    setCart(data);
  };

  const value = useMemo(() => ({ cart, loading, fetchCart, addToCart, updateQuantity, removeItem }), [cart, loading, fetchCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  return useContext(CartContext);
}
