import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import type { Product, Category, InventoryAudit } from '../types';

type InventoryContextType = {
  products: Product[];
  categories: Category[];
  auditLog: InventoryAudit[];
  getProducts: () => Product[];
  getProduct: (id: number) => Product | undefined;
  updateStock: (productId: number, newQty: number) => void;
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (id: number, product: Partial<Product>) => void;
  deleteProduct: (id: number) => void;
  getStockAlerts: () => Product[];
  decreaseStock: (productId: number, qty: number) => boolean;
  increaseStock: (productId: number, qty: number, notes?: string) => void;
  adjustStock: (productId: number, newStock: number, reason: string, notes?: string, userName?: string) => void;
};

const InventoryContext = createContext<InventoryContextType | null>(null);

const CATEGORIES: Category[] = [
  { id: 1, name: 'Frutas', emoji: '🍎' },
  { id: 2, name: 'Verduras/Hortalizas', emoji: '🥬' },
  { id: 3, name: 'Víveres/Secos', emoji: '🥛' }
];

const INITIAL_PRODUCTS: Product[] = [
  // Frutas
  { id: 1, categoryId: 1, categoryName: 'Frutas', name: 'Manzana Roja', unit: 'kg', costPrice: 2.50, salePrice: 4.00, stock: 25, minStock: 5 },
  { id: 2, categoryId: 1, categoryName: 'Frutas', name: 'Plátano Maduro', unit: 'kg', costPrice: 1.20, salePrice: 2.00, stock: 40, minStock: 10 },
  { id: 3, categoryId: 1, categoryName: 'Frutas', name: 'Naranja Valencia', unit: 'kg', costPrice: 1.80, salePrice: 3.00, stock: 30, minStock: 8 },
  { id: 4, categoryId: 1, categoryName: 'Frutas', name: 'Papaya', unit: 'kg', costPrice: 3.00, salePrice: 5.00, stock: 12, minStock: 5 },
  { id: 5, categoryId: 1, categoryName: 'Frutas', name: 'Piña', unit: 'unidad', costPrice: 2.00, salePrice: 3.50, stock: 8, minStock: 3 },
  // Verduras
  { id: 6, categoryId: 2, categoryName: 'Verduras/Hortalizas', name: 'Tomate Rojo', unit: 'kg', costPrice: 1.50, salePrice: 2.50, stock: 20, minStock: 5 },
  { id: 7, categoryId: 2, categoryName: 'Verduras/Hortalizas', name: 'Lechuga Fresca', unit: 'unidad', costPrice: 0.80, salePrice: 1.50, stock: 35, minStock: 10 },
  { id: 8, categoryId: 2, categoryName: 'Verduras/Hortalizas', name: 'Cebolla Blanca', unit: 'kg', costPrice: 1.00, salePrice: 1.80, stock: 50, minStock: 15 },
  { id: 9, categoryId: 2, categoryName: 'Verduras/Hortalizas', name: 'Zanahoria', unit: 'kg', costPrice: 0.90, salePrice: 1.60, stock: 28, minStock: 8 },
  { id: 10, categoryId: 2, categoryName: 'Verduras/Hortalizas', name: 'Perejil Fresco', unit: 'manojo', costPrice: 0.30, salePrice: 0.75, stock: 15, minStock: 5 },
  // Víveres
  { id: 11, categoryId: 3, categoryName: 'Víveres/Secos', name: 'Arroz Blanco (1kg)', unit: 'bolsa', costPrice: 1.50, salePrice: 2.50, stock: 60, minStock: 15 },
  { id: 12, categoryId: 3, categoryName: 'Víveres/Secos', name: 'Frijoles Negros (1kg)', unit: 'bolsa', costPrice: 2.00, salePrice: 3.50, stock: 40, minStock: 10 },
  { id: 13, categoryId: 3, categoryName: 'Víveres/Secos', name: 'Aceite de Cocina (1L)', unit: 'botella', costPrice: 3.50, salePrice: 5.50, stock: 25, minStock: 8 },
  { id: 14, categoryId: 3, categoryName: 'Víveres/Secos', name: 'Sal Refinada (1kg)', unit: 'bolsa', costPrice: 0.50, salePrice: 1.00, stock: 100, minStock: 20 },
  { id: 15, categoryId: 3, categoryName: 'Víveres/Secos', name: 'Azúcar Morena (1kg)', unit: 'bolsa', costPrice: 1.20, salePrice: 2.00, stock: 45, minStock: 12 }
];

export function InventoryProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('fruteria_products');
    if (saved) {
      try { return JSON.parse(saved); } catch { return INITIAL_PRODUCTS; }
    }
    return INITIAL_PRODUCTS;
  });

  const [auditLog, setAuditLog] = useState<InventoryAudit[]>(() => {
    const saved = localStorage.getItem('fruteria_audit');
    if (saved) {
      try { return JSON.parse(saved); } catch { return []; }
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem('fruteria_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('fruteria_audit', JSON.stringify(auditLog));
  }, [auditLog]);

  const getProducts = useCallback(() => products, [products]);

  const getProduct = useCallback((id: number) => products.find(p => p.id === id), [products]);

  const getStockAlerts = useCallback(() => {
    return products.filter(p => p.stock <= p.minStock);
  }, [products]);

  const addAuditEntry = (entry: Omit<InventoryAudit, 'id' | 'date'>) => {
    const newEntry: InventoryAudit = {
      ...entry,
      id: `AUD_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      date: new Date().toISOString()
    };
    setAuditLog(prev => [newEntry, ...prev]);
  };

  const updateStock = (productId: number, newQty: number) => {
    setProducts(prev => prev.map(p =>
      p.id === productId ? { ...p, stock: newQty } : p
    ));
  };

  const decreaseStock = (productId: number, qty: number): boolean => {
    const product = products.find(p => p.id === productId);
    if (!product) return false;
    if (product.stock < qty) return false;
    
    setProducts(prev => prev.map(p =>
      p.id === productId ? { ...p, stock: p.stock - qty } : p
    ));
    return true;
  };

  const increaseStock = (productId: number, qty: number, notes?: string) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const previousStock = product.stock;
    const newStock = previousStock + qty;
    
    setProducts(prev => prev.map(p =>
      p.id === productId ? { ...p, stock: newStock } : p
    ));
    
    addAuditEntry({
      productId,
      productName: product.name,
      type: 'entrada',
      previousStock,
      newStock,
      notes: notes || 'Entrada de mercancía'
    });
  };

  const adjustStock = (productId: number, newStock: number, reason: string, notes?: string, userName?: string) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const previousStock = product.stock;
    
    setProducts(prev => prev.map(p =>
      p.id === productId ? { ...p, stock: newStock } : p
    ));
    
    addAuditEntry({
      productId,
      productName: product.name,
      type: 'ajuste',
      previousStock,
      newStock,
      reason,
      notes,
      user: userName
    });
  };

  const addProduct = (product: Omit<Product, 'id'>) => {
    const newId = Math.max(...products.map(p => p.id), 0) + 1;
    setProducts(prev => [...prev, { ...product, id: newId }]);
  };

  const updateProduct = (id: number, updates: Partial<Product>) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const deleteProduct = (id: number) => {
    setProducts(prev => prev.filter(p => p.id !== id));
  };

  return (
    <InventoryContext.Provider value={{
      products,
      categories: CATEGORIES,
      auditLog,
      getProducts,
      getProduct,
      updateStock,
      addProduct,
      updateProduct,
      deleteProduct,
      getStockAlerts,
      decreaseStock,
      increaseStock,
      adjustStock
    }}>
      {children}
    </InventoryContext.Provider>
  );
}

export function useInventory() {
  const context = useContext(InventoryContext);
  if (!context) {
    throw new Error('useInventory debe usarse dentro de InventoryProvider');
  }
  return context;
}
