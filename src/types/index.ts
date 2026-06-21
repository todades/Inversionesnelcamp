// Usuario de autenticación
export type User = {
  id: string;
  email: string;
  name: string;
  role: 'gerente' | 'empleado';
  status: 'active' | 'inactive';
}

// Producto
export type Product = {
  id: number;
  categoryId: number;
  categoryName: string;
  name: string;
  unit: 'kg' | 'unidad' | 'bolsa' | 'botella' | 'manojo' | 'sacos' | 'cestas';
  costPrice: number;
  salePrice: number;
  stock: number;
  minStock: number;
}

// Item en carrito/venta
export type SaleItem = {
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

// Venta
export type Sale = {
  id: string;
  date: string;
  customer: string;
  items: SaleItem[];
  total: number;
  paymentType: 'efectivo' | 'credito';
  status: 'pagado' | 'pendiente';
  createdBy?: string;
}

// Cliente
export type Customer = {
  id: string;
  name: string;
  address: string;
  phone: string;
  createdDate?: string;
  totalPurchases?: number;
}

// Unidad de medida para recepción de proveedores
export type ProviderUnit = 'kilos' | 'cestas' | 'sacos';

// Registro de pago a proveedor
export type ProviderPaymentRecord = {
  id: string;
  providerEntryId: string;
  amount: number;
  date: string;
  method: 'efectivo' | 'transferencia';
  receivedBy?: string;
}

// Registro de Proveedor (mercancía recibida a crédito)
export type ProviderEntry = {
  id: string;
  providerName: string;
  productName: string;
  quantity: number;
  unit: ProviderUnit;
  unitPrice: number;
  totalAmount: number;
  amountPaid: number;
  amountPending: number;
  arrivalDate: string;
  paymentStatus: 'pagado' | 'pendiente' | 'parcial';
  notes?: string;
  paymentHistory?: ProviderPaymentRecord[];
}

// Categoría
export type Category = {
  id: number;
  name: string;
  emoji: string;
}

// Filtros de reporte
export type ReportFilters = {
  startDate: string;
  endDate: string;
  category?: number;
  customer?: string;
  minPrice?: number;
  maxPrice?: number;
}

// Registro de auditoría de inventario
export type InventoryAudit = {
  id: string;
  productId: number;
  productName: string;
  type: 'entrada' | 'ajuste';
  previousStock: number;
  newStock: number;
  reason?: string;
  notes?: string;
  date: string;
  user?: string;
}
