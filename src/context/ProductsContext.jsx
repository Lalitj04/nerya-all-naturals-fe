import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { products as initialProductsList } from '../data/products';

const STORAGE_KEY = 'nerya_products';

const getInitialProducts = () => {
  return initialProductsList.map((p) => ({
    ...p,
    inventory: typeof p.inventory === 'number' ? p.inventory : 99,
  }));
};

const loadFromStorage = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

const saveToStorage = (products) => {
  try {
    const toSave = products.map((p) => ({
      ...p,
      image: typeof p.image === 'string' ? p.image : (p.image?.default ?? p.image),
    }));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  } catch (e) {
    console.error('Failed to save products', e);
  }
};

const ProductsContext = createContext();

export const useProducts = () => {
  const ctx = useContext(ProductsContext);
  if (!ctx) throw new Error('useProducts must be used within ProductsProvider');
  return ctx;
};

export const ProductsProvider = ({ children }) => {
  const [products, setProducts] = useState(() => {
    const stored = loadFromStorage();
    if (stored && Array.isArray(stored) && stored.length > 0) return stored;
    const withInventory = getInitialProducts();
    saveToStorage(withInventory);
    return withInventory;
  });

  useEffect(() => {
    saveToStorage(products);
  }, [products]);

  const getProductById = useCallback(
    (id) => products.find((p) => p.id === parseInt(id, 10)),
    [products]
  );

  const getProductsByCategory = useCallback(
    (category) => products.filter((p) => p.category === category),
    [products]
  );

  const getCategoryTitle = useCallback((category) => {
    const titles = {
      skincare: 'Skincare Products',
      haircare: 'Haircare Products',
      'edible-oils': 'Edible Oils',
      'body-care': 'Body Care Products',
    };
    return titles[category] || 'Products';
  }, []);

  const addProduct = useCallback((product) => {
    const nextId =
      products.length > 0 ? Math.max(...products.map((p) => p.id)) + 1 : 1;
    setProducts((prev) => [
      ...prev,
      {
        ...product,
        id: nextId,
        inventory: typeof product.inventory === 'number' ? product.inventory : 0,
      },
    ]);
  }, [products.length]);

  const updateProduct = useCallback((id, updates) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === parseInt(id, 10) ? { ...p, ...updates } : p))
    );
  }, []);

  const deleteProduct = useCallback((id) => {
    setProducts((prev) => prev.filter((p) => p.id !== parseInt(id, 10)));
  }, []);

  const updateInventory = useCallback((productId, quantity) => {
    const num = parseInt(quantity, 10);
    if (Number.isNaN(num) || num < 0) return;
    setProducts((prev) =>
      prev.map((p) =>
        p.id === parseInt(productId, 10) ? { ...p, inventory: num } : p
      )
    );
  }, []);

  const value = {
    products,
    getProductById,
    getProductsByCategory,
    getCategoryTitle,
    addProduct,
    updateProduct,
    deleteProduct,
    updateInventory,
  };

  return (
    <ProductsContext.Provider value={value}>{children}</ProductsContext.Provider>
  );
};
