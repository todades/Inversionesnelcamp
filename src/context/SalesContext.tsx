import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import type { Sale, ProviderEntry, Customer, ProviderPaymentRecord } from '../types';

type SalesContextType = {
  sales: Sale[];
  providers: ProviderEntry[];
  customers: Customer[];
  addSale: (sale: Omit<Sale, 'id'>, createdBy?: string) => Sale;
  updateSaleStatus: (saleId: string, status: 'pagado' | 'pendiente') => void;
  addProviderEntry: (entry: Omit<ProviderEntry, 'id' | 'amountPaid' | 'amountPending' | 'paymentStatus' | 'paymentHistory'>) => ProviderEntry;
  recordProviderPayment: (entryId: string, amount: number, method: 'efectivo' | 'transferencia', receivedBy?: string) => boolean;
  updateProviderEntry: (entryId: string, updates: Partial<ProviderEntry>) => void;
  deleteProviderEntry: (entryId: string) => void;
  getSalesByDateRange: (start: string, end: string) => Sale[];
  calculateMetrics: (startDate?: string, endDate?: string) => {
    totalRevenue: number;
    totalCost: number;
    totalProfit: number;
    marginPercent: number;
    averageTicket: number;
    transactionCount: number;
  };
  getProductSales: (startDate?: string, endDate?: string) => Map<number, { name: string; qty: number; revenue: number; cost: number }>;
  getSalesByCategory: (startDate?: string, endDate?: string) => { name: string; value: number }[];
  getSalesByDay: (startDate?: string, endDate?: string) => { date: string; revenue: number; tickets: number }[];
  addCustomer: (customer: Omit<Customer, 'id'>) => Customer;
  // Totales de proveedores
  getProvidersMetrics: () => {
    totalOwed: number;
    totalPaid: number;
    totalPending: number;
    pendingCount: number;
    overdueCount: number;
  };
};

const SalesContext = createContext<SalesContextType | null>(null);

const INITIAL_CUSTOMERS: Customer[] = [
  { id: 'C001', name: 'Doña María González', address: 'Calle Principal 123', phone: '555-1001' },
  { id: 'C002', name: 'Don Pedro López', address: 'Av. Central 456', phone: '555-1002' },
  { id: 'C003', name: 'Familia Rodríguez', address: 'Calle 3 789', phone: '555-1003' },
  { id: 'C004', name: 'Cocina Comunitaria', address: 'Parque Central', phone: '555-1004' },
  { id: 'C005', name: 'Restaurante El Sabor', address: 'Calle Mayor 321', phone: '555-1005' },
  { id: 'C006', name: 'Supermercado Barrio', address: 'Centro Comercial 654', phone: '555-1006' },
  { id: 'C007', name: 'Doña Rosa Martínez', address: 'Calle 5 987', phone: '555-1007' },
  { id: 'C008', name: 'Tienda de Don Luis', address: 'Esquina Principal 111', phone: '555-1008' },
  { id: 'C009', name: 'Escuela Primaria Local', address: 'Zona Educativa 222', phone: '555-1009' },
  { id: 'C010', name: 'Comedor Escolar', address: 'Zona Educativa 223', phone: '555-1010' },
  { id: 'C011', name: 'Kiosco Juan', address: 'Calle 2 333', phone: '555-1011' },
  { id: 'C012', name: 'Ventas al Detal', address: 'Centro 444', phone: '555-1012' }
];

const INITIAL_SALES: Sale[] = [
  {
    id: 'V001',
    date: '2024-11-15',
    customer: 'Doña María González',
    items: [
      { productId: 1, productName: 'Manzana Roja', quantity: 3, unitPrice: 4.00, subtotal: 12.00 },
      { productId: 6, productName: 'Tomate Rojo', quantity: 2, unitPrice: 2.50, subtotal: 5.00 }
    ],
    total: 17.00,
    paymentType: 'efectivo',
    status: 'pagado',
    createdBy: 'María González'
  },
  {
    id: 'V002',
    date: '2024-11-15',
    customer: 'Don Pedro López',
    items: [
      { productId: 2, productName: 'Plátano Maduro', quantity: 5, unitPrice: 2.00, subtotal: 10.00 },
      { productId: 8, productName: 'Cebolla Blanca', quantity: 3, unitPrice: 1.80, subtotal: 5.40 }
    ],
    total: 15.40,
    paymentType: 'efectivo',
    status: 'pagado',
    createdBy: 'Juan Rodríguez'
  },
  {
    id: 'V003',
    date: '2024-11-14',
    customer: 'Restaurante El Sabor',
    items: [
      { productId: 6, productName: 'Tomate Rojo', quantity: 10, unitPrice: 2.50, subtotal: 25.00 },
      { productId: 9, productName: 'Zanahoria', quantity: 8, unitPrice: 1.60, subtotal: 12.80 },
      { productId: 11, productName: 'Arroz Blanco (1kg)', quantity: 5, unitPrice: 2.50, subtotal: 12.50 }
    ],
    total: 50.30,
    paymentType: 'credito',
    status: 'pendiente',
    createdBy: 'Juan Rodríguez'
  },
  {
    id: 'V004',
    date: '2024-11-14',
    customer: 'Familia Rodríguez',
    items: [
      { productId: 3, productName: 'Naranja Valencia', quantity: 4, unitPrice: 3.00, subtotal: 12.00 },
      { productId: 7, productName: 'Lechuga Fresca', quantity: 2, unitPrice: 1.50, subtotal: 3.00 }
    ],
    total: 15.00,
    paymentType: 'efectivo',
    status: 'pagado',
    createdBy: 'María González'
  },
  {
    id: 'V005',
    date: '2024-11-13',
    customer: 'Doña Rosa Martínez',
    items: [
      { productId: 12, productName: 'Frijoles Negros (1kg)', quantity: 3, unitPrice: 3.50, subtotal: 10.50 },
      { productId: 14, productName: 'Sal Refinada (1kg)', quantity: 2, unitPrice: 1.00, subtotal: 2.00 }
    ],
    total: 12.50,
    paymentType: 'efectivo',
    status: 'pagado',
    createdBy: 'María González'
  },
  {
    id: 'V006',
    date: '2024-11-12',
    customer: 'Doña Rosa Martínez',
    items: [
      { productId: 4, productName: 'Papaya', quantity: 2, unitPrice: 5.00, subtotal: 10.00 },
      { productId: 5, productName: 'Piña', quantity: 1, unitPrice: 3.50, subtotal: 3.50 },
      { productId: 10, productName: 'Perejil Fresco', quantity: 3, unitPrice: 0.75, subtotal: 2.25 }
    ],
    total: 15.75,
    paymentType: 'efectivo',
    status: 'pagado',
    createdBy: 'María González'
  },
  {
    id: 'V007',
    date: '2024-11-12',
    customer: 'Cocina Comunitaria',
    items: [
      { productId: 1, productName: 'Manzana Roja', quantity: 5, unitPrice: 4.00, subtotal: 20.00 },
      { productId: 3, productName: 'Naranja Valencia', quantity: 6, unitPrice: 3.00, subtotal: 18.00 }
    ],
    total: 38.00,
    paymentType: 'efectivo',
    status: 'pagado',
    createdBy: 'Juan Rodríguez'
  },
  {
    id: 'V008',
    date: '2024-11-10',
    customer: 'Kiosco Juan',
    items: [
      { productId: 11, productName: 'Arroz Blanco (1kg)', quantity: 4, unitPrice: 2.50, subtotal: 10.00 },
      { productId: 13, productName: 'Aceite de Cocina (1L)', quantity: 2, unitPrice: 5.50, subtotal: 11.00 }
    ],
    total: 21.00,
    paymentType: 'efectivo',
    status: 'pagado',
    createdBy: 'Juan Rodríguez'
  }
];

// 5 registros iniciales de proveedores
const INITIAL_PROVIDERS: ProviderEntry[] = [
  {
    id: 'PR001',
    providerName: 'Distribuidora El Campo C.A.',
    productName: 'Tomate Rojo',
    quantity: 50,
    unit: 'kilos',
    unitPrice: 1.20,
    totalAmount: 60.00,
    amountPaid: 60.00,
    amountPending: 0.00,
    arrivalDate: '2024-11-15',
    paymentStatus: 'pagado',
    notes: 'Carga semanal, tomate de primera calidad',
    paymentHistory: [
      { id: 'PP001', providerEntryId: 'PR001', amount: 60.00, date: '2024-11-15', method: 'transferencia' }
    ]
  },
  {
    id: 'PR002',
    providerName: 'Hacienda Los Olivos',
    productName: 'Papas Blancas',
    quantity: 25,
    unit: 'sacos',
    unitPrice: 18.00,
    totalAmount: 450.00,
    amountPaid: 200.00,
    amountPending: 250.00,
    arrivalDate: '2024-11-12',
    paymentStatus: 'parcial',
    notes: 'Sacos de 50kg cada uno. Pago parcial anticipado.',
    paymentHistory: [
      { id: 'PP002', providerEntryId: 'PR002', amount: 200.00, date: '2024-11-12', method: 'efectivo' }
    ]
  },
  {
    id: 'PR003',
    providerName: 'Frutas del Trópico S.A.',
    productName: 'Plátano Maduro',
    quantity: 80,
    unit: 'kilos',
    unitPrice: 0.90,
    totalAmount: 72.00,
    amountPaid: 0.00,
    amountPending: 72.00,
    arrivalDate: '2024-11-14',
    paymentStatus: 'pendiente',
    notes: 'Plátano de la costa, entrega a crédito a 15 días'
  },
  {
    id: 'PR004',
    providerName: 'Cooperativa Agrícola La Esperanza',
    productName: 'Cebolla Blanca',
    quantity: 15,
    unit: 'cestas',
    unitPrice: 12.50,
    totalAmount: 187.50,
    amountPaid: 0.00,
    amountPending: 187.50,
    arrivalDate: '2024-10-10',
    paymentStatus: 'pendiente',
    notes: 'Cestas de 10kg. Factura con vencimiento a 30 días. PENDIENTE DE PAGO.'
  },
  {
    id: 'PR005',
    providerName: 'Distribuidora de Granos del Sur',
    productName: 'Arroz Blanco',
    quantity: 40,
    unit: 'sacos',
    unitPrice: 22.00,
    totalAmount: 880.00,
    amountPaid: 880.00,
    amountPending: 0.00,
    arrivalDate: '2024-11-05',
    paymentStatus: 'pagado',
    notes: 'Sacos de 1kg empaquetados, listos para venta',
    paymentHistory: [
      { id: 'PP003', providerEntryId: 'PR005', amount: 880.00, date: '2024-11-07', method: 'transferencia' }
    ]
  }
];

export function SalesProvider({ children }: { children: ReactNode }) {
  const [sales, setSales] = useState<Sale[]>(() => {
    const saved = localStorage.getItem('fruteria_sales');
    if (saved) {
      try { return JSON.parse(saved); } catch { return INITIAL_SALES; }
    }
    return INITIAL_SALES;
  });

  const [providers, setProviders] = useState<ProviderEntry[]>(() => {
    const saved = localStorage.getItem('fruteria_providers');
    if (saved) {
      try { return JSON.parse(saved); } catch { return INITIAL_PROVIDERS; }
    }
    return INITIAL_PROVIDERS;
  });

  const [customers, setCustomers] = useState<Customer[]>(() => {
    const saved = localStorage.getItem('fruteria_customers');
    if (saved) {
      try { return JSON.parse(saved); } catch { return INITIAL_CUSTOMERS; }
    }
    return INITIAL_CUSTOMERS;
  });

  useEffect(() => {
    localStorage.setItem('fruteria_sales', JSON.stringify(sales));
  }, [sales]);

  useEffect(() => {
    localStorage.setItem('fruteria_providers', JSON.stringify(providers));
  }, [providers]);

  useEffect(() => {
    localStorage.setItem('fruteria_customers', JSON.stringify(customers));
  }, [customers]);

  const addCustomer = (customer: Omit<Customer, 'id'>): Customer => {
    const newId = `C${String(customers.length + 1).padStart(3, '0')}`;
    const newCustomer: Customer = { ...customer, id: newId, createdDate: new Date().toISOString() };
    setCustomers(prev => [...prev, newCustomer]);
    return newCustomer;
  };

  const addSale = (sale: Omit<Sale, 'id'>, createdBy?: string): Sale => {
    const newId = `V${String(sales.length + 1).padStart(3, '0')}`;
    const newSale: Sale = {
      ...sale,
      id: newId,
      createdBy
    };
    setSales(prev => [newSale, ...prev]);
    return newSale;
  };

  const updateSaleStatus = (saleId: string, status: 'pagado' | 'pendiente') => {
    setSales(prev => prev.map(s => s.id === saleId ? { ...s, status } : s));
  };

  // ========= PROVEEDORES =========
  const addProviderEntry = (entry: Omit<ProviderEntry, 'id' | 'amountPaid' | 'amountPending' | 'paymentStatus' | 'paymentHistory'>): ProviderEntry => {
    const newId = `PR${String(providers.length + 1).padStart(3, '0')}`;
    const newEntry: ProviderEntry = {
      ...entry,
      id: newId,
      amountPaid: 0,
      amountPending: entry.totalAmount,
      paymentStatus: 'pendiente',
      paymentHistory: []
    };
    setProviders(prev => [newEntry, ...prev]);
    return newEntry;
  };

  const recordProviderPayment = (
    entryId: string,
    amount: number,
    method: 'efectivo' | 'transferencia',
    receivedBy?: string
  ): boolean => {
    const entry = providers.find(p => p.id === entryId);
    if (!entry) return false;
    if (amount <= 0 || amount > entry.amountPending) return false;

    const paymentId = `PP${Date.now()}_${Math.random().toString(36).substring(2, 5)}`;
    const newPayment: ProviderPaymentRecord = {
      id: paymentId,
      providerEntryId: entryId,
      amount,
      date: new Date().toISOString().split('T')[0],
      method,
      receivedBy
    };

    setProviders(prev => prev.map(p => {
      if (p.id !== entryId) return p;
      const newAmountPaid = p.amountPaid + amount;
      const newAmountPending = Math.max(0, p.totalAmount - newAmountPaid);
      const newStatus: ProviderEntry['paymentStatus'] =
        newAmountPending === 0 ? 'pagado' :
        newAmountPaid > 0 ? 'parcial' : 'pendiente';
      return {
        ...p,
        amountPaid: newAmountPaid,
        amountPending: newAmountPending,
        paymentStatus: newStatus,
        paymentHistory: [...(p.paymentHistory || []), newPayment]
      };
    }));
    return true;
  };

  const updateProviderEntry = (entryId: string, updates: Partial<ProviderEntry>) => {
    setProviders(prev => prev.map(p => p.id === entryId ? { ...p, ...updates } : p));
  };

  const deleteProviderEntry = (entryId: string) => {
    setProviders(prev => prev.filter(p => p.id !== entryId));
  };

  const getProvidersMetrics = useCallback(() => {
    const totalOwed = providers.reduce((sum, p) => sum + p.totalAmount, 0);
    const totalPaid = providers.reduce((sum, p) => sum + p.amountPaid, 0);
    const totalPending = providers.reduce((sum, p) => sum + p.amountPending, 0);
    const pendingCount = providers.filter(p => p.amountPending > 0).length;
    // Vencido: más de 30 días desde llegada y aún debe
    const overdueCount = providers.filter(p => {
      if (p.amountPending <= 0) return false;
      const days = Math.floor(
        (new Date().getTime() - new Date(p.arrivalDate).getTime()) / (1000 * 60 * 60 * 24)
      );
      return days > 30;
    }).length;
    return { totalOwed, totalPaid, totalPending, pendingCount, overdueCount };
  }, [providers]);

  const getSalesByDateRange = useCallback((start: string, end: string): Sale[] => {
    return sales.filter(s => {
      const saleDate = s.date;
      return saleDate >= start && saleDate <= end;
    });
  }, [sales]);

  const calculateMetrics = useCallback((startDate?: string, endDate?: string) => {
    const filteredSales = startDate && endDate
      ? getSalesByDateRange(startDate, endDate)
      : sales;

    const totalRevenue = filteredSales.reduce((sum, s) => sum + s.total, 0);
    const transactionCount = filteredSales.length;
    const averageTicket = transactionCount > 0 ? totalRevenue / transactionCount : 0;

    const productCosts: Record<number, number> = {
      1: 2.50, 2: 1.20, 3: 1.80, 4: 3.00, 5: 2.00,
      6: 1.50, 7: 0.80, 8: 1.00, 9: 0.90, 10: 0.30,
      11: 1.50, 12: 2.00, 13: 3.50, 14: 0.50, 15: 1.20
    };

    let totalCost = 0;
    filteredSales.forEach(sale => {
      sale.items.forEach(item => {
        const cost = productCosts[item.productId] || item.unitPrice * 0.6;
        totalCost += cost * item.quantity;
      });
    });

    const totalProfit = totalRevenue - totalCost;
    const marginPercent = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;

    return {
      totalRevenue,
      totalCost,
      totalProfit,
      marginPercent,
      averageTicket,
      transactionCount
    };
  }, [sales, getSalesByDateRange]);

  const getProductSales = useCallback((startDate?: string, endDate?: string) => {
    const filteredSales = startDate && endDate
      ? getSalesByDateRange(startDate, endDate)
      : sales;

    const productMap = new Map<number, { name: string; qty: number; revenue: number; cost: number }>();

    const productCosts: Record<number, number> = {
      1: 2.50, 2: 1.20, 3: 1.80, 4: 3.00, 5: 2.00,
      6: 1.50, 7: 0.80, 8: 1.00, 9: 0.90, 10: 0.30,
      11: 1.50, 12: 2.00, 13: 3.50, 14: 0.50, 15: 1.20
    };

    filteredSales.forEach(sale => {
      sale.items.forEach(item => {
        const existing = productMap.get(item.productId);
        const cost = productCosts[item.productId] || item.unitPrice * 0.6;
        if (existing) {
          existing.qty += item.quantity;
          existing.revenue += item.subtotal;
          existing.cost += cost * item.quantity;
        } else {
          productMap.set(item.productId, {
            name: item.productName,
            qty: item.quantity,
            revenue: item.subtotal,
            cost: cost * item.quantity
          });
        }
      });
    });

    return productMap;
  }, [sales, getSalesByDateRange]);

  const getSalesByCategory = useCallback((startDate?: string, endDate?: string) => {
    const filteredSales = startDate && endDate
      ? getSalesByDateRange(startDate, endDate)
      : sales;

    const categories: Record<string, number> = {
      'Frutas': 0,
      'Verduras/Hortalizas': 0,
      'Víveres/Secos': 0
    };

    const productCategoryMap: Record<number, string> = {
      1: 'Frutas', 2: 'Frutas', 3: 'Frutas', 4: 'Frutas', 5: 'Frutas',
      6: 'Verduras/Hortalizas', 7: 'Verduras/Hortalizas', 8: 'Verduras/Hortalizas', 9: 'Verduras/Hortalizas', 10: 'Verduras/Hortalizas',
      11: 'Víveres/Secos', 12: 'Víveres/Secos', 13: 'Víveres/Secos', 14: 'Víveres/Secos', 15: 'Víveres/Secos'
    };

    filteredSales.forEach(sale => {
      sale.items.forEach(item => {
        const cat = productCategoryMap[item.productId] || 'Otros';
        categories[cat] = (categories[cat] || 0) + item.subtotal;
      });
    });

    return Object.entries(categories).map(([name, value]) => ({ name, value }));
  }, [sales, getSalesByDateRange]);

  const getSalesByDay = useCallback((startDate?: string, endDate?: string) => {
    const filteredSales = startDate && endDate
      ? getSalesByDateRange(startDate, endDate)
      : sales;

    const dayMap = new Map<string, { revenue: number; tickets: number }>();

    filteredSales.forEach(sale => {
      const existing = dayMap.get(sale.date);
      if (existing) {
        existing.revenue += sale.total;
        existing.tickets += 1;
      } else {
        dayMap.set(sale.date, { revenue: sale.total, tickets: 1 });
      }
    });

    return Array.from(dayMap.entries())
      .map(([date, data]) => ({ date, ...data }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [sales, getSalesByDateRange]);

  return (
    <SalesContext.Provider value={{
      sales,
      providers,
      customers,
      addSale,
      updateSaleStatus,
      addProviderEntry,
      recordProviderPayment,
      updateProviderEntry,
      deleteProviderEntry,
      getSalesByDateRange,
      calculateMetrics,
      getProductSales,
      getSalesByCategory,
      getSalesByDay,
      addCustomer,
      getProvidersMetrics
    }}>
      {children}
    </SalesContext.Provider>
  );
}

export function useSales() {
  const context = useContext(SalesContext);
  if (!context) {
    throw new Error('useSales debe usarse dentro de SalesProvider');
  }
  return context;
}
