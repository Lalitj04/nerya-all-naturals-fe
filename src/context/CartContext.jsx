import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import PropTypes from 'prop-types';
import { useUser } from './UserContext';
import * as cartService from '../services/cartService';

const CartContext = createContext();

const GUEST_CART_KEY = 'cart';
// Display metadata (image/category) is not returned by the server cart, so we
// cache it locally keyed by productId to keep the cart UI rich after reloads.
const CART_META_KEY = 'nerya_cart_meta';

// Resilient numeric price extraction — tolerates the server cart's numeric
// `unitPrice`, the product's numeric `sellingPrice`/`price`, and legacy
// formatted strings like "$29.99".
export const getUnitPrice = (item) => {
  if (typeof item.unitPrice === 'number') return item.unitPrice;
  if (typeof item.sellingPrice === 'number') return item.sellingPrice;
  if (typeof item.price === 'number') return item.price;
  if (typeof item.price === 'string') {
    const parsed = parseFloat(item.price.replace(/[^0-9.]/g, ''));
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  return 0;
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
};

const loadMeta = () => {
  try {
    return JSON.parse(localStorage.getItem(CART_META_KEY)) || {};
  } catch {
    return {};
  }
};

const saveMeta = (meta) => {
  localStorage.setItem(CART_META_KEY, JSON.stringify(meta));
};

const loadGuestCart = () => {
  try {
    return JSON.parse(localStorage.getItem(GUEST_CART_KEY)) || [];
  } catch {
    localStorage.removeItem(GUEST_CART_KEY);
    return [];
  }
};

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useUser();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const metaRef = useRef(loadMeta());

  // Merge cached display meta (image/category) onto a list of cart items.
  const withMeta = useCallback(
    (items) =>
      items.map((it) => {
        const meta = metaRef.current[it.productId] || {};
        return { image: meta.image, category: meta.category, ...it };
      }),
    []
  );

  // Normalize a server CartResponse into the flat item shape the UI consumes.
  const applyServerCart = useCallback(
    (cart) => {
      const items = (cart?.items || []).map((it) => ({
        id: it.productId,
        productId: it.productId,
        sku: it.sku,
        name: it.name,
        quantity: it.quantity,
        unitPrice: it.unitPrice,
        lineTotal: it.lineTotal,
      }));
      setCartItems(withMeta(items));
    },
    [withMeta]
  );

  const rememberMeta = useCallback((product) => {
    if (!product?.id) return;
    metaRef.current[product.id] = {
      image: product.image || product.primaryImageUrl,
      category: product.category || product.categoryName,
    };
    saveMeta(metaRef.current);
  }, []);

  const persistGuestCart = (items) => {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
  };

  // Load the server cart on login (merging any guest items first), or fall back
  // to the local guest cart when logged out.
  useEffect(() => {
    let cancelled = false;

    const syncOnAuth = async () => {
      setLoading(true);
      setError(null);
      try {
        const guest = loadGuestCart();
        // Merge each guest line into the server cart (best-effort).
        for (const item of guest) {
          try {
            await cartService.addItem(item.productId ?? item.id, item.quantity);
          } catch {
            // Skip lines that can't be merged (e.g. out of stock).
          }
        }
        localStorage.removeItem(GUEST_CART_KEY);
        const cart = await cartService.getCart();
        if (!cancelled) applyServerCart(cart);
      } catch (err) {
        if (!cancelled) setError(err.apiError || err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    if (isAuthenticated) {
      syncOnAuth();
    } else {
      setCartItems(withMeta(loadGuestCart()));
    }

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, applyServerCart, withMeta]);

  const addToCart = useCallback(
    async (product, quantity = 1) => {
      rememberMeta(product);
      const productId = product.id;

      if (isAuthenticated) {
        setError(null);
        const cart = await cartService.addItem(productId, quantity);
        applyServerCart(cart);
        return;
      }

      // Guest cart: merge locally.
      setCartItems((prev) => {
        const existing = prev.find((it) => it.id === productId);
        let next;
        if (existing) {
          next = prev.map((it) =>
            it.id === productId ? { ...it, quantity: it.quantity + quantity } : it
          );
        } else {
          next = [
            ...prev,
            {
              id: productId,
              productId,
              name: product.name,
              image: product.image || product.primaryImageUrl,
              category: product.category || product.categoryName,
              unitPrice: getUnitPrice(product),
              quantity,
            },
          ];
        }
        persistGuestCart(next);
        return next;
      });
    },
    [isAuthenticated, applyServerCart, rememberMeta]
  );

  const removeFromCart = useCallback(
    async (productId) => {
      if (isAuthenticated) {
        const cart = await cartService.removeItem(productId);
        applyServerCart(cart);
        return;
      }
      setCartItems((prev) => {
        const next = prev.filter((it) => it.id !== productId);
        persistGuestCart(next);
        return next;
      });
    },
    [isAuthenticated, applyServerCart]
  );

  const updateQuantity = useCallback(
    async (productId, quantity) => {
      if (quantity <= 0) return removeFromCart(productId);

      if (isAuthenticated) {
        const cart = await cartService.setItemQuantity(productId, quantity);
        applyServerCart(cart);
        return;
      }
      setCartItems((prev) => {
        const next = prev.map((it) =>
          it.id === productId ? { ...it, quantity } : it
        );
        persistGuestCart(next);
        return next;
      });
    },
    [isAuthenticated, applyServerCart, removeFromCart]
  );

  const clearCart = useCallback(async () => {
    if (isAuthenticated) {
      const cart = await cartService.clearCart();
      applyServerCart(cart);
      return;
    }
    setCartItems([]);
    persistGuestCart([]);
  }, [isAuthenticated, applyServerCart]);

  const getTotalItems = () =>
    cartItems.reduce((total, item) => total + item.quantity, 0);

  const getTotalPrice = () =>
    cartItems.reduce(
      (total, item) =>
        total + (typeof item.lineTotal === 'number'
          ? item.lineTotal
          : getUnitPrice(item) * item.quantity),
      0
    );

  const value = {
    cartItems,
    loading,
    error,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getTotalItems,
    getTotalPrice,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

CartProvider.propTypes = {
  children: PropTypes.node.isRequired,
};
