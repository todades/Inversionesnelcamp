import { useState, useMemo } from 'react';
import * as XLSX from 'xlsx';
import {
  Plus,
  Download,
  Eye,
  FileText,
  Edit3,
  Trash2,
  Search,
  ShoppingCart,
  TrendingUp,
  DollarSign,
  X,
  Minus,
  Plus as PlusIcon
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useInventory } from '../context/InventoryContext';
import { useSales } from '../context/SalesContext';
import { formatCurrency, formatDate, todayISO, daysAgoISO, firstDayOfMonthISO, lastDayOfMonthISO } from '../utils/calculations';
import { exportSaleReceiptPDF } from '../utils/pdfGenerator';
import type { SaleItem, Sale } from '../types';

type TabKey = 'hoy' | '7dias' | 'mes' | 'todas';

type CartItem = SaleItem & { stock: number };

export default function Sales() {
  const { user } = useAuth();
  const { products, decreaseStock } = useInventory();
  const { sales, customers, addSale, updateSaleStatus } = useSales();

  const [activeTab, setActiveTab] = useState<TabKey>('hoy');
  const [search, setSearch] = useState('');
  const [showNewSaleModal, setShowNewSaleModal] = useState(false);
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);

  // Estado de nueva venta
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [customCustomerName, setCustomCustomerName] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [successSale, setSuccessSale] = useState<Sale | null>(null);

  const today = todayISO();

  const dateRange = useMemo(() => {
    switch (activeTab) {
      case 'hoy': return { start: today, end: today };
      case '7dias': return { start: daysAgoISO(7), end: today };
      case 'mes': return { start: firstDayOfMonthISO(), end: lastDayOfMonthISO() };
      case 'todas': return { start: '2020-01-01', end: '2099-12-31' };
    }
  }, [activeTab, today]);

  const filteredSales = useMemo(() => {
    return sales.filter(s => {
      const inRange = s.date >= dateRange.start && s.date <= dateRange.end;
      const matchesSearch = !search ||
        s.customer.toLowerCase().includes(search.toLowerCase()) ||
        s.id.toLowerCase().includes(search.toLowerCase()) ||
        s.items.some(i => i.productName.toLowerCase().includes(search.toLowerCase()));
      return inRange && matchesSearch;
    });
  }, [sales, dateRange, search]);

  const kpis = useMemo(() => {
    const total = filteredSales.reduce((sum, s) => sum + s.total, 0);
    const count = filteredSales.length;
    const avg = count > 0 ? total / count : 0;
    return { total, count, avg };
  }, [filteredSales]);

  const cartTotal = cart.reduce((sum, i) => sum + i.subtotal, 0);
  const hasStockIssues = cart.some(i => i.quantity > i.stock);

  const addToCart = (productId: number) => {
    const product = products.find(p => p.id === productId);
    if (!product || product.stock <= 0) return;

    setCart(prev => {
      const existing = prev.find(i => i.productId === productId);
      if (existing) {
        if (existing.quantity >= product.stock) return prev;
        return prev.map(i =>
          i.productId === productId
            ? { ...i, quantity: i.quantity + 1, subtotal: (i.quantity + 1) * i.unitPrice }
            : i
        );
      }
      return [...prev, {
        productId: product.id,
        productName: product.name,
        quantity: 1,
        unitPrice: product.salePrice,
        subtotal: product.salePrice,
        stock: product.stock
      }];
    });
  };

  const updateCartQty = (productId: number, delta: number) => {
    setCart(prev => prev.map(i => {
      if (i.productId !== productId) return i;
      const newQty = Math.max(0, i.quantity + delta);
      if (newQty === 0) return null;
      if (newQty > i.stock) return i;
      return { ...i, quantity: newQty, subtotal: newQty * i.unitPrice };
    }).filter(Boolean) as CartItem[]);
  };

  const removeFromCart = (productId: number) => {
    setCart(prev => prev.filter(i => i.productId !== productId));
  };

  const resetNewSale = () => {
    setSelectedCustomer('');
    setCustomCustomerName('');
    setCart([]);
    setSuccessSale(null);
  };

  const closeNewSaleModal = () => {
    setShowNewSaleModal(false);
    if (!successSale) resetNewSale();
  };

  const handleRegisterSale = async () => {
    if (cart.length === 0 || hasStockIssues) return;
    setSubmitting(true);

    const customerName = selectedCustomer === '__otro' ? customCustomerName : selectedCustomer;
    if (!customerName) {
      setSubmitting(false);
      alert('Por favor seleccione un cliente');
      return;
    }

    // Descontar stock
    let stockOk = true;
    for (const item of cart) {
      const ok = decreaseStock(item.productId, item.quantity);
      if (!ok) { stockOk = false; break; }
    }

    if (!stockOk) {
      alert('Error: No hay suficiente stock para algunos productos');
      setSubmitting(false);
      return;
    }

    // Registrar venta
    const newSale = addSale({
      date: todayISO(),
      customer: customerName,
      items: cart.map(({ stock: _, ...rest }) => rest),
      total: cartTotal,
      paymentType: 'efectivo',
      status: 'pagado'
    }, user?.name);

    setSubmitting(false);
    setSuccessSale(newSale);
  };

  const handleDownloadReceipt = () => {
    if (successSale) {
      exportSaleReceiptPDF(successSale, user?.name);
    }
  };

  const handleAnnullSale = (sale: Sale) => {
    if (confirm(`¿Anular la venta ${sale.id}? Esta acción no se puede deshacer.`)) {
      updateSaleStatus(sale.id, 'pendiente');
    }
  };

  const handleExportExcel = () => {
    const data = filteredSales.map(s => ({
      'ID Venta': s.id,
      'Fecha': s.date,
      'Cliente': s.customer,
      'Productos': s.items.map(i => `${i.productName}×${i.quantity}`).join(', '),
      'Total': s.total,
      'Tipo Pago': s.paymentType,
      'Estado': s.status
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Ventas');
    XLSX.writeFile(wb, `Ventas_${dateRange.start}_${dateRange.end}.xlsx`);
  };

  const tabClass = (tab: TabKey) =>
    `px-3 py-1.5 text-[12px] font-medium rounded-md transition-colors ${
      activeTab === tab
        ? 'bg-green-600 text-white'
        : 'text-slate-600 hover:bg-slate-100'
    }`;

  return (
    <div className="space-y-5">
      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-50 rounded-lg flex items-center justify-center">
              <DollarSign size={20} className="text-emerald-600" />
            </div>
            <div>
              <p className="text-[11px] text-slate-500 uppercase font-semibold tracking-wider">Total {activeTab === 'hoy' ? 'Hoy' : 'Período'}</p>
              <p className="text-[14px] font-bold text-emerald-700 leading-tight">{formatCurrency(kpis.total)}</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
              <ShoppingCart size={20} className="text-blue-600" />
            </div>
            <div>
              <p className="text-[11px] text-slate-500 uppercase font-semibold tracking-wider">Ventas Registradas</p>
              <p className="text-xl font-bold text-slate-800">{kpis.count}</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center">
              <TrendingUp size={20} className="text-slate-600" />
            </div>
            <div>
              <p className="text-[11px] text-slate-500 uppercase font-semibold tracking-wider">Ticket Promedio</p>
              <p className="text-[14px] font-bold text-slate-800 leading-tight">{formatCurrency(kpis.avg)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Acciones y filtros */}
      <div className="card p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => { resetNewSale(); setShowNewSaleModal(true); }}
              className="btn-primary"
            >
              <Plus size={15} />
              Nueva Venta
            </button>
            <button onClick={handleExportExcel} className="btn-secondary">
              <Download size={15} />
              Exportar
            </button>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Buscar venta..."
                className="pl-8 w-52"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 mt-3 pt-3 border-t border-slate-100">
          <button onClick={() => setActiveTab('hoy')} className={tabClass('hoy')}>Hoy</button>
          <button onClick={() => setActiveTab('7dias')} className={tabClass('7dias')}>Últimos 7 días</button>
          <button onClick={() => setActiveTab('mes')} className={tabClass('mes')}>Este mes</button>
          <button onClick={() => setActiveTab('todas')} className={tabClass('todas')}>Todas</button>
        </div>
      </div>

      {/* Tabla */}
      <div className="card overflow-hidden">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Venta</th>
                <th>Fecha</th>
                <th>Cliente</th>
                <th>Productos</th>
                <th>Total</th>
                <th>Pago</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredSales.map(sale => (
                <tr key={sale.id}>
                  <td className="font-mono text-[12px] font-medium text-slate-700">{sale.id}</td>
                  <td className="text-[12px] text-slate-600">{formatDate(sale.date)}</td>
                  <td className="text-[12px] font-medium text-slate-800">{sale.customer}</td>
                  <td>
                    <div className="flex flex-wrap gap-1">
                      {sale.items.slice(0, 2).map((item, i) => (
                        <span key={i} className="inline-block text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                          {item.productName} ×{item.quantity}
                        </span>
                      ))}
                      {sale.items.length > 2 && (
                        <span className="text-[10px] text-slate-400 font-medium">+{sale.items.length - 2}</span>
                      )}
                    </div>
                  </td>
                  <td className="font-bold text-green-700">{formatCurrency(sale.total)}</td>
                  <td>
                    <span className={`badge ${sale.paymentType === 'efectivo' ? 'badge-green' : 'badge-amber'}`}>
                      {sale.paymentType === 'efectivo' ? 'Efectivo' : 'Crédito'}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${sale.status === 'pagado' ? 'badge-green' : 'badge-amber'}`}>
                      {sale.status === 'pagado' ? 'Pagado' : 'Pendiente'}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center gap-0.5">
                      <button
                        onClick={() => setSelectedSale(sale)}
                        className="p-1.5 rounded hover:bg-slate-100 text-slate-600"
                        title="Ver detalle"
                      >
                        <Eye size={14} />
                      </button>
                      <button
                        onClick={() => exportSaleReceiptPDF(sale, user?.name)}
                        className="p-1.5 rounded hover:bg-green-50 text-green-600"
                        title="Recibo PDF"
                      >
                        <FileText size={14} />
                      </button>
                      {user?.role === 'gerente' && (
                        <>
                          <button
                            className="p-1.5 rounded hover:bg-slate-100 text-slate-500"
                            title="Editar"
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            onClick={() => handleAnnullSale(sale)}
                            className="p-1.5 rounded hover:bg-rose-50 text-rose-500"
                            title="Anular"
                          >
                            <Trash2 size={14} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filteredSales.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center py-10 text-slate-400 text-[12px]">
                    No hay ventas en el período seleccionado
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Nueva Venta */}
      {showNewSaleModal && (
        <div className="modal-overlay" onClick={closeNewSaleModal}>
          <div className="modal-content max-w-2xl" onClick={e => e.stopPropagation()}>
            {successSale ? (
              <div className="p-8 text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-3xl">✅</span>
                </div>
                <h3 className="text-lg font-bold text-slate-800 mb-2">¡Venta registrada exitosamente!</h3>
                <p className="text-[13px] text-slate-500 mb-1">Venta #{successSale.id}</p>
                <p className="text-lg font-bold text-green-700 mb-6 leading-tight">{formatCurrency(successSale.total)}</p>
                <div className="flex gap-3 justify-center">
                  <button
                    onClick={() => { handleDownloadReceipt(); }}
                    className="btn-secondary"
                  >
                    <FileText size={15} />
                    Descargar Recibo
                  </button>
                  <button
                    onClick={() => { resetNewSale(); setCart([]); setSelectedCustomer(''); setCustomCustomerName(''); }}
                    className="btn-primary"
                  >
                    <Plus size={15} />
                    Nueva Venta
                  </button>
                  <button
                    onClick={() => { setShowNewSaleModal(false); resetNewSale(); }}
                    className="btn-secondary"
                  >
                    Cerrar
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                  <h3 className="text-[15px] font-bold text-slate-800">🛒 Nueva Venta</h3>
                  <button onClick={closeNewSaleModal} className="p-1 rounded hover:bg-slate-100">
                    <X size={18} className="text-slate-500" />
                  </button>
                </div>

                <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
                  {/* Cliente */}
                  <div>
                    <label className="mb-1">Cliente</label>
                    <select
                      value={selectedCustomer}
                      onChange={e => setSelectedCustomer(e.target.value)}
                    >
                      <option value="">-- Seleccionar cliente --</option>
                      {customers.map(c => (
                        <option key={c.id} value={c.name}>{c.name}</option>
                      ))}
                      <option value="__otro">➕ Otro / Cliente nuevo</option>
                    </select>

                    {selectedCustomer === '__otro' && (
                      <div className="mt-2">
                        <input
                          type="text"
                          value={customCustomerName}
                          onChange={e => setCustomCustomerName(e.target.value)}
                          placeholder="Nombre del cliente"
                        />
                      </div>
                    )}
                  </div>

                  {/* Selector de productos */}
                  <div>
                    <label className="mb-2">Productos disponibles</label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {products.filter(p => p.stock > 0).map(p => (
                        <button
                          key={p.id}
                          onClick={() => addToCart(p.id)}
                          className="text-left p-2.5 bg-slate-50 hover:bg-green-50 border border-slate-200 hover:border-green-300 rounded-lg transition-colors"
                        >
                          <p className="text-[12px] font-medium text-slate-800 line-clamp-1">{p.name}</p>
                          <div className="flex items-center justify-between mt-1">
                            <span className="text-[11px] text-slate-500">Stock: {p.stock} {p.unit}</span>
                            <span className="text-[12px] font-bold text-green-700">{formatCurrency(p.salePrice)}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Carrito */}
                  <div>
                    <label className="mb-2">Carrito ({cart.length} items)</label>
                    {cart.length === 0 ? (
                      <div className="border border-dashed border-slate-300 rounded-lg p-6 text-center text-slate-400 text-[12px]">
                        No hay productos en el carrito. Haz clic en los productos de arriba para agregarlos.
                      </div>
                    ) : (
                      <div className="border border-slate-200 rounded-lg overflow-hidden">
                        <table>
                          <thead>
                            <tr>
                              <th>Producto</th>
                              <th className="w-24">Cant.</th>
                              <th>Precio</th>
                              <th>Subtotal</th>
                              <th></th>
                            </tr>
                          </thead>
                          <tbody>
                            {cart.map(item => {
                              const overStock = item.quantity > item.stock;
                              return (
                                <tr key={item.productId} className={overStock ? 'bg-rose-50' : ''}>
                                  <td className="text-[12px] font-medium">{item.productName}</td>
                                  <td>
                                    <div className="flex items-center gap-1">
                                      <button
                                        onClick={() => updateCartQty(item.productId, -1)}
                                        className="w-6 h-6 rounded bg-slate-100 hover:bg-slate-200 flex items-center justify-center"
                                      >
                                        <Minus size={11} />
                                      </button>
                                      <span className="w-8 text-center text-[12px] font-semibold">{item.quantity}</span>
                                      <button
                                        onClick={() => updateCartQty(item.productId, +1)}
                                        className="w-6 h-6 rounded bg-green-100 hover:bg-green-200 text-green-700 flex items-center justify-center"
                                      >
                                        <PlusIcon size={11} />
                                      </button>
                                    </div>
                                    {overStock && <p className="text-[10px] text-rose-600 mt-0.5">¡Solo hay {item.stock}!</p>}
                                  </td>
                                  <td className="text-[12px] text-slate-600">{formatCurrency(item.unitPrice)}</td>
                                  <td className="text-[12px] font-semibold text-slate-800">{formatCurrency(item.subtotal)}</td>
                                  <td>
                                    <button
                                      onClick={() => removeFromCart(item.productId)}
                                      className="p-1 rounded hover:bg-rose-50 text-rose-500"
                                    >
                                      <X size={13} />
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {/* Tipo de pago */}
                  <div>
                    <label className="mb-2">Tipo de pago</label>
                    <div className="flex items-center gap-2 px-4 py-3 bg-green-50 border border-green-200 rounded-lg">
                      <DollarSign size={18} className="text-green-600" />
                      <span className="text-[13px] font-semibold text-green-700">Pago en Efectivo</span>
                    </div>
                  </div>
                </div>

                <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
                  <div>
                    <p className="text-[11px] text-slate-500 uppercase font-semibold tracking-wider">Total a pagar</p>
                    <p className="text-lg font-bold text-emerald-700 leading-tight">{formatCurrency(cartTotal)}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={closeNewSaleModal} className="btn-secondary">Cancelar</button>
                    <button
                      onClick={handleRegisterSale}
                      disabled={cart.length === 0 || hasStockIssues || submitting}
                      className="btn-primary"
                    >
                      {submitting ? 'Registrando...' : 'Registrar Venta'}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Modal Ver Detalle */}
      {selectedSale && (
        <div className="modal-overlay" onClick={() => setSelectedSale(null)}>
          <div className="modal-content max-w-md p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[15px] font-bold text-slate-800">Detalle de Venta {selectedSale.id}</h3>
              <button onClick={() => setSelectedSale(null)} className="p-1 rounded hover:bg-slate-100">
                <X size={18} className="text-slate-500" />
              </button>
            </div>
            <div className="space-y-3 text-[13px]">
              <div className="flex justify-between"><span className="text-slate-500">Fecha:</span><span className="font-medium">{formatDate(selectedSale.date)}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Cliente:</span><span className="font-medium">{selectedSale.customer}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Tipo de pago:</span><span className="font-medium">{selectedSale.paymentType}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Vendedor:</span><span className="font-medium">{selectedSale.createdBy || '—'}</span></div>
              <hr className="my-3 border-slate-200" />
              <p className="font-semibold text-slate-800">Productos:</p>
              {selectedSale.items.map((item, i) => (
                <div key={i} className="flex justify-between bg-slate-50 px-3 py-2 rounded">
                  <span>{item.productName} × {item.quantity}</span>
                  <span className="font-medium">{formatCurrency(item.subtotal)}</span>
                </div>
              ))}
              <div className="flex justify-between pt-3 border-t-2 border-slate-300">
                <span className="font-bold">TOTAL:</span>
                <span className="font-bold text-green-700 text-sm leading-tight">{formatCurrency(selectedSale.total)}</span>
              </div>
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={() => setSelectedSale(null)} className="btn-secondary flex-1 justify-center">Cerrar</button>
              <button
                onClick={() => { exportSaleReceiptPDF(selectedSale, user?.name); }}
                className="btn-primary flex-1 justify-center"
              >
                <FileText size={14} />
                Recibo PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
