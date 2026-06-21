import { useState, useMemo } from 'react';
import * as XLSX from 'xlsx';
import {
  Plus,
  Download,
  Eye,
  DollarSign,
  Edit3,
  Clock,
  Truck,
  AlertTriangle,
  X,
  TrendingDown,
  Package,
  Trash2
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useSales } from '../context/SalesContext';
import { formatCurrency, formatDate, daysSince, todayISO } from '../utils/calculations';
import type { ProviderEntry, ProviderUnit } from '../types';

type TabKey = 'todos' | 'pendientes' | 'pagados' | 'vencidos';
type ModalType = 'nuevo' | 'pago' | 'detalle' | null;

const UNIDADES: { value: ProviderUnit; label: string }[] = [
  { value: 'kilos', label: 'Kilos' },
  { value: 'cestas', label: 'Cestas' },
  { value: 'sacos', label: 'Sacos' }
];

export default function Proveedores() {
  const { user } = useAuth();
  const { providers, addProviderEntry, recordProviderPayment, deleteProviderEntry, getProvidersMetrics } = useSales();
  const isGerente = user?.role === 'gerente';

  const [activeTab, setActiveTab] = useState<TabKey>('todos');
  const [modalType, setModalType] = useState<ModalType>(null);
  const [selectedEntry, setSelectedEntry] = useState<ProviderEntry | null>(null);

  // Nuevo registro
  const [newProviderName, setNewProviderName] = useState('');
  const [newProductName, setNewProductName] = useState('');
  const [newQuantity, setNewQuantity] = useState('');
  const [newUnit, setNewUnit] = useState<ProviderUnit>('kilos');
  const [newUnitPrice, setNewUnitPrice] = useState('');
  const [newArrivalDate, setNewArrivalDate] = useState(todayISO());
  const [newNotes, setNewNotes] = useState('');

  // Pago
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState<'efectivo' | 'transferencia'>('efectivo');
  const [paySuccess, setPaySuccess] = useState(false);

  const metrics = getProvidersMetrics();

  const filteredEntries = useMemo(() => {
    return providers.filter(p => {
      const days = daysSince(p.arrivalDate);
      switch (activeTab) {
        case 'pendientes':
          return p.paymentStatus === 'pendiente' || p.paymentStatus === 'parcial';
        case 'pagados':
          return p.paymentStatus === 'pagado';
        case 'vencidos':
          return p.amountPending > 0 && days > 30;
        case 'todos':
        default:
          return true;
      }
    });
  }, [providers, activeTab]);

  const closeModal = () => {
    setModalType(null);
    setSelectedEntry(null);
    setNewProviderName('');
    setNewProductName('');
    setNewQuantity('');
    setNewUnit('kilos');
    setNewUnitPrice('');
    setNewArrivalDate(todayISO());
    setNewNotes('');
    setPayAmount('');
    setPayMethod('efectivo');
    setPaySuccess(false);
  };

  const openPaymentModal = (entry: ProviderEntry) => {
    setSelectedEntry(entry);
    setModalType('pago');
    setPayAmount(String(entry.amountPending));
  };

  const handleNewEntry = () => {
    const qty = parseFloat(newQuantity);
    const price = parseFloat(newUnitPrice);
    if (!newProviderName || !newProductName || isNaN(qty) || qty <= 0 || isNaN(price) || price <= 0) {
      alert('Por favor complete todos los campos correctamente');
      return;
    }
    addProviderEntry({
      providerName: newProviderName,
      productName: newProductName,
      quantity: qty,
      unit: newUnit,
      unitPrice: price,
      totalAmount: qty * price,
      arrivalDate: newArrivalDate,
      notes: newNotes
    });
    closeModal();
  };

  const handlePayment = () => {
    if (!selectedEntry || !payAmount) return;
    const amount = parseFloat(payAmount);
    if (isNaN(amount) || amount <= 0 || amount > selectedEntry.amountPending) return;
    const ok = recordProviderPayment(selectedEntry.id, amount, payMethod, user?.name);
    if (ok) {
      setPaySuccess(true);
      setTimeout(() => closeModal(), 1500);
    }
  };

  const handleDeleteEntry = (entry: ProviderEntry) => {
    if (!isGerente) return;
    if (confirm(`¿Eliminar el registro de ${entry.providerName} (${entry.productName})?`)) {
      deleteProviderEntry(entry.id);
    }
  };

  const handleExportExcel = () => {
    const data = providers.map(p => {
      const days = daysSince(p.arrivalDate);
      const pct = p.totalAmount > 0 ? (p.amountPaid / p.totalAmount) * 100 : 0;
      return {
        'Proveedor': p.providerName,
        'Producto': p.productName,
        'Cantidad': `${p.quantity} ${p.unit}`,
        'Precio Unit.': p.unitPrice,
        'Total': p.totalAmount,
        'Pagado': p.amountPaid,
        'Pendiente': p.amountPending,
        '% Pagado': `${pct.toFixed(0)}%`,
        'Estado': p.paymentStatus,
        'Fecha Llegada': p.arrivalDate,
        'Días desde llegada': days,
        'Notas': p.notes || ''
      };
    });
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Proveedores');
    XLSX.writeFile(wb, `Proveedores_${todayISO()}.xlsx`);
  };

  // Datos para gráfica de detalle
  const paymentHistoryData = useMemo(() => {
    if (!selectedEntry?.paymentHistory) return [];
    const sorted = [...selectedEntry.paymentHistory].sort((a, b) => a.date.localeCompare(b.date));
    let runningTotal = selectedEntry.totalAmount;
    const data = [{ date: formatDate(selectedEntry.arrivalDate), monto: runningTotal, tipo: 'Recepción' }];
    sorted.forEach(p => {
      runningTotal -= p.amount;
      data.push({ date: formatDate(p.date), monto: Math.max(0, runningTotal), tipo: 'Pago' });
    });
    return data;
  }, [selectedEntry]);

  const tabClass = (tab: TabKey) =>
    `px-3 py-1.5 text-[12px] font-medium rounded-md transition-colors ${
      activeTab === tab
        ? 'bg-green-600 text-white'
        : 'text-slate-600 hover:bg-slate-100'
    }`;

  const statusBadge = (status: ProviderEntry['paymentStatus']) => {
    switch (status) {
      case 'pagado':
        return <span className="badge badge-green">Pagado</span>;
      case 'parcial':
        return <span className="badge badge-blue">Pago Parcial</span>;
      case 'pendiente':
      default:
        return <span className="badge badge-amber">Pendiente</span>;
    }
  };

  return (
    <div className="space-y-5">
      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-50 rounded-lg flex items-center justify-center">
              <DollarSign size={20} className="text-amber-600" />
            </div>
            <div>
              <p className="text-[11px] text-slate-500 uppercase font-semibold tracking-wider">Total por Pagar</p>
              <p className="text-[14px] font-bold text-slate-800 leading-tight">{formatCurrency(metrics.totalPending)}</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
              <Truck size={20} className="text-blue-600" />
            </div>
            <div>
              <p className="text-[11px] text-slate-500 uppercase font-semibold tracking-wider">Envíos Pendientes</p>
              <p className="text-xl font-bold text-slate-800">{metrics.pendingCount}</p>
            </div>
          </div>
        </div>
        {isGerente && (
          <div className="card p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-rose-50 rounded-lg flex items-center justify-center">
                <AlertTriangle size={20} className="text-rose-600" />
              </div>
              <div>
                <p className="text-[11px] text-slate-500 uppercase font-semibold tracking-wider">Vencidos ({'>'}30 días)</p>
                <p className="text-xl font-bold text-rose-600">{metrics.overdueCount}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Acciones */}
      <div className="card p-4">
        <div className="flex flex-wrap items-center gap-2">
          {isGerente && (
            <button onClick={() => setModalType('nuevo')} className="btn-primary">
              <Plus size={15} />
              Nuevo Registro
            </button>
          )}
          <button onClick={handleExportExcel} className="btn-secondary">
            <Download size={15} />
            Exportar Excel
          </button>

          <div className="flex-1"></div>

          <div className="flex items-center gap-1.5">
            <button onClick={() => setActiveTab('todos')} className={tabClass('todos')}>Todos</button>
            <button onClick={() => setActiveTab('pendientes')} className={tabClass('pendientes')}>Pendientes</button>
            <button onClick={() => setActiveTab('pagados')} className={tabClass('pagados')}>Pagados</button>
            {isGerente && (
              <button onClick={() => setActiveTab('vencidos')} className={tabClass('vencidos')}>Vencidos</button>
            )}
          </div>
        </div>
      </div>

      {/* Tabla */}
      <div className="card overflow-hidden">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Proveedor</th>
                <th>Producto</th>
                <th>Cantidad</th>
                <th>Precio Llegada</th>
                <th>Total</th>
                <th>Estado</th>
                <th>Fecha Llegada</th>
                <th>Días</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredEntries.map(entry => {
                const days = daysSince(entry.arrivalDate);
                const pctPaid = entry.totalAmount > 0 ? (entry.amountPaid / entry.totalAmount) * 100 : 0;
                return (
                  <tr key={entry.id}>
                    <td>
                      <p className="font-medium text-slate-800">{entry.providerName}</p>
                      {entry.notes && <p className="text-[11px] text-slate-500 line-clamp-1 max-w-[180px]">{entry.notes}</p>}
                    </td>
                    <td className="font-medium text-slate-700">{entry.productName}</td>
                    <td className="text-[12px] text-slate-600">
                      <span className="font-semibold text-slate-800">{entry.quantity}</span> {entry.unit}
                    </td>
                    <td className="text-[12px] text-slate-600">{formatCurrency(entry.unitPrice)} / {entry.unit.slice(0, -1)}</td>
                    <td>
                      <p className="font-bold text-slate-800">{formatCurrency(entry.totalAmount)}</p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <div className="w-14 h-1 bg-slate-200 rounded-full overflow-hidden">
                          <div className="h-full bg-green-500" style={{ width: `${pctPaid}%` }} />
                        </div>
                        <span className="text-[10px] text-slate-500">{pctPaid.toFixed(0)}%</span>
                      </div>
                    </td>
                    <td>{statusBadge(entry.paymentStatus)}</td>
                    <td className="text-[12px] text-slate-600">{formatDate(entry.arrivalDate)}</td>
                    <td>
                      {entry.amountPending > 0 ? (
                        <span className={`text-[12px] font-semibold ${
                          days < 15 ? 'text-green-600' :
                          days <= 30 ? 'text-amber-600' :
                          'text-rose-600'
                        }`}>
                          {days} días
                        </span>
                      ) : (
                        <span className="badge badge-green">Pagado</span>
                      )}
                    </td>
                    <td>
                      <div className="flex items-center gap-0.5">
                        <button
                          onClick={() => { setSelectedEntry(entry); setModalType('detalle'); }}
                          className="p-1.5 rounded hover:bg-slate-100 text-slate-600"
                          title="Ver detalle"
                        >
                          <Eye size={14} />
                        </button>
                        {entry.amountPending > 0 && (
                          <button
                            onClick={() => openPaymentModal(entry)}
                            className="p-1.5 rounded hover:bg-green-50 text-green-600"
                            title="Registrar pago"
                          >
                            <DollarSign size={14} />
                          </button>
                        )}
                        {isGerente && (
                          <>
                            <button
                              className="p-1.5 rounded hover:bg-slate-100 text-slate-500"
                              title="Editar"
                            >
                              <Edit3 size={14} />
                            </button>
                            <button
                              onClick={() => handleDeleteEntry(entry)}
                              className="p-1.5 rounded hover:bg-rose-50 text-rose-500"
                              title="Eliminar"
                            >
                              <Trash2 size={14} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredEntries.length === 0 && (
                <tr>
                  <td colSpan={9} className="text-center py-10 text-slate-400 text-[12px]">
                    <Package size={32} className="mx-auto mb-2 opacity-40" />
                    No hay registros en esta categoría
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Nuevo Registro */}
      {modalType === 'nuevo' && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content max-w-lg p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-[15px] font-bold text-slate-800">🚚 Nuevo Registro de Proveedor</h3>
              <button onClick={closeModal} className="p-1 rounded hover:bg-slate-100">
                <X size={18} className="text-slate-500" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label>Nombre del Proveedor</label>
                <input
                  type="text"
                  value={newProviderName}
                  onChange={e => setNewProviderName(e.target.value)}
                  placeholder="Ej: Distribuidora El Campo C.A."
                />
              </div>

              <div>
                <label>Producto recibido</label>
                <input
                  type="text"
                  value={newProductName}
                  onChange={e => setNewProductName(e.target.value)}
                  placeholder="Ej: Tomate Rojo"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label>Cantidad</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={newQuantity}
                    onChange={e => setNewQuantity(e.target.value)}
                    placeholder="0"
                  />
                </div>
                <div>
                  <label>Unidad</label>
                  <select value={newUnit} onChange={e => setNewUnit(e.target.value as ProviderUnit)}>
                    {UNIDADES.map(u => (
                      <option key={u.value} value={u.value}>{u.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label>Precio Unitario</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={newUnitPrice}
                    onChange={e => setNewUnitPrice(e.target.value)}
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div>
                <label>Fecha de llegada</label>
                <input
                  type="date"
                  value={newArrivalDate}
                  onChange={e => setNewArrivalDate(e.target.value)}
                />
              </div>

              <div>
                <label>Notas (opcional)</label>
                <input
                  type="text"
                  value={newNotes}
                  onChange={e => setNewNotes(e.target.value)}
                  placeholder="Observaciones, calidad, etc."
                />
              </div>

              {newQuantity && newUnitPrice && (
                <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] text-green-700 font-medium">Total a pagar:</span>
                    <span className="text-[13px] font-bold text-green-700 leading-tight">
                      {formatCurrency((parseFloat(newQuantity) || 0) * (parseFloat(newUnitPrice) || 0))}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-2 mt-6">
              <button onClick={closeModal} className="btn-secondary flex-1 justify-center">Cancelar</button>
              <button onClick={handleNewEntry} className="btn-primary flex-1 justify-center">
                Registrar Recepción
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Registrar Pago */}
      {modalType === 'pago' && selectedEntry && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content max-w-md p-6" onClick={e => e.stopPropagation()}>
            {paySuccess ? (
              <div className="text-center py-6">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-3xl">✅</span>
                </div>
                <h3 className="text-lg font-bold text-slate-800 mb-1">Pago registrado</h3>
                <p className="text-[13px] text-slate-500">El abono al proveedor fue aplicado exitosamente.</p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-[15px] font-bold text-slate-800">💰 Registrar Pago a Proveedor</h3>
                  <button onClick={closeModal} className="p-1 rounded hover:bg-slate-100">
                    <X size={18} className="text-slate-500" />
                  </button>
                </div>

                <div className="bg-slate-50 rounded-lg p-4 mb-4 space-y-2">
                  <div className="flex justify-between text-[12px]">
                    <span className="text-slate-500">Proveedor:</span>
                    <span className="font-semibold text-slate-800">{selectedEntry.providerName}</span>
                  </div>
                  <div className="flex justify-between text-[12px]">
                    <span className="text-slate-500">Producto:</span>
                    <span className="text-slate-700">{selectedEntry.productName} ({selectedEntry.quantity} {selectedEntry.unit})</span>
                  </div>
                  <div className="flex justify-between text-[12px]">
                    <span className="text-slate-500">Total factura:</span>
                    <span className="text-slate-700">{formatCurrency(selectedEntry.totalAmount)}</span>
                  </div>
                  <div className="flex justify-between text-[12px]">
                    <span className="text-slate-500">Ya pagado:</span>
                    <span className="text-green-600">{formatCurrency(selectedEntry.amountPaid)}</span>
                  </div>
                  <div className="flex justify-between text-[12px] pt-2 border-t border-slate-200">
                    <span className="text-slate-500 font-semibold">Pendiente:</span>
                    <span className="text-amber-600 font-bold">{formatCurrency(selectedEntry.amountPending)}</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label>Monto a pagar (máx: {formatCurrency(selectedEntry.amountPending)})</label>
                    <input
                      type="number"
                      min="0"
                      max={selectedEntry.amountPending}
                      step="0.01"
                      value={payAmount}
                      onChange={e => setPayAmount(e.target.value)}
                    />
                  </div>

                  <div>
                    <label>Método de pago</label>
                    <select value={payMethod} onChange={e => setPayMethod(e.target.value as 'efectivo' | 'transferencia')}>
                      <option value="efectivo">Efectivo</option>
                      <option value="transferencia">Transferencia</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-2 mt-6">
                  <button onClick={closeModal} className="btn-secondary flex-1 justify-center">Cancelar</button>
                  <button
                    onClick={handlePayment}
                    disabled={!payAmount || parseFloat(payAmount) <= 0 || parseFloat(payAmount) > selectedEntry.amountPending}
                    className="btn-primary flex-1 justify-center"
                  >
                    Registrar Pago
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Modal Detalle */}
      {modalType === 'detalle' && selectedEntry && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content max-w-2xl p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-[15px] font-bold text-slate-800">📋 Detalle de Recepción</h3>
              <button onClick={closeModal} className="p-1 rounded hover:bg-slate-100">
                <X size={18} className="text-slate-500" />
              </button>
            </div>

            <div className="mb-5">
              <h4 className="text-[14px] font-semibold text-slate-800">{selectedEntry.providerName}</h4>
              <p className="text-[12px] text-slate-500 italic">"{selectedEntry.productName} — {selectedEntry.quantity} {selectedEntry.unit}"</p>
              {selectedEntry.notes && <p className="text-[12px] text-slate-600 mt-1">{selectedEntry.notes}</p>}

              <div className="grid grid-cols-3 gap-3 mt-4">
                <div className="bg-slate-50 rounded-lg p-3 text-center">
                  <p className="text-[10px] text-slate-500 uppercase font-semibold">Total</p>
                  <p className="text-[15px] font-bold text-slate-800">{formatCurrency(selectedEntry.totalAmount)}</p>
                </div>
                <div className="bg-green-50 rounded-lg p-3 text-center">
                  <p className="text-[10px] text-green-600 uppercase font-semibold">Pagado</p>
                  <p className="text-[15px] font-bold text-green-700">{formatCurrency(selectedEntry.amountPaid)}</p>
                </div>
                <div className="bg-amber-50 rounded-lg p-3 text-center">
                  <p className="text-[10px] text-amber-600 uppercase font-semibold">Pendiente</p>
                  <p className="text-[15px] font-bold text-amber-700">{formatCurrency(selectedEntry.amountPending)}</p>
                </div>
              </div>
            </div>

            {/* Gráfica */}
            <div className="mb-5">
              <h5 className="text-[12px] font-semibold text-slate-700 mb-2 flex items-center gap-1.5">
                <TrendingDown size={14} />
                Evolución de la deuda
              </h5>
              <div className="h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={paymentHistoryData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748b' }} />
                    <YAxis tick={{ fontSize: 10, fill: '#64748b' }} tickFormatter={(v) => `$${v}`} />
                    <Tooltip
                      formatter={(value: any) => formatCurrency(Number(value))}
                      contentStyle={{ fontSize: '11px', borderRadius: '8px' }}
                    />
                    <Bar dataKey="monto" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Historial de pagos */}
            <div>
              <h5 className="text-[12px] font-semibold text-slate-700 mb-2 flex items-center gap-1.5">
                <Clock size={14} />
                Historial de pagos
              </h5>
              {selectedEntry.paymentHistory && selectedEntry.paymentHistory.length > 0 ? (
                <div className="border border-slate-200 rounded-lg overflow-hidden">
                  <table>
                    <thead>
                      <tr>
                        <th>Fecha</th>
                        <th>Monto</th>
                        <th>Método</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[...selectedEntry.paymentHistory].reverse().map(p => (
                        <tr key={p.id}>
                          <td className="text-[12px]">{formatDate(p.date)}</td>
                          <td className="text-[12px] font-semibold text-green-600">{formatCurrency(p.amount)}</td>
                          <td className="text-[12px] text-slate-600 capitalize">{p.method}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-[12px] text-slate-400 text-center py-4 bg-slate-50 rounded-lg">
                  No hay pagos registrados para este envío
                </p>
              )}
            </div>

            <div className="flex gap-2 mt-6">
              <button onClick={closeModal} className="btn-secondary flex-1 justify-center">Cerrar</button>
              {selectedEntry.amountPending > 0 && (
                <button
                  onClick={() => { closeModal(); openPaymentModal(selectedEntry); }}
                  className="btn-primary flex-1 justify-center"
                >
                  <DollarSign size={14} />
                  Registrar Pago
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
