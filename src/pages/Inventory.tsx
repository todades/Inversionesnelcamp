import { useState, useMemo } from 'react';
import * as XLSX from 'xlsx';
import {
  Plus,
  Edit3,
  Download,
  FileText,
  Search,
  Filter,
  Trash2,
  TrendingUp,
  X,
  Package,
  AlertTriangle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useInventory } from '../context/InventoryContext';
import { formatCurrency, calcMargin, marginColorClass } from '../utils/calculations';
import { exportInventoryPDF } from '../utils/pdfGenerator';
import type { Product } from '../types';

type ModalType = 'entrada' | 'ajuste' | null;

export default function Inventory() {
  const { user } = useAuth();
  const { products, categories, increaseStock, adjustStock, deleteProduct } = useInventory();
  const isGerente = user?.role === 'gerente';

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<number | 'all'>('all');
  const [onlyLowStock, setOnlyLowStock] = useState(false);
  const [modalType, setModalType] = useState<ModalType>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Estados para modales
  const [entradaQty, setEntradaQty] = useState('');
  const [entradaNota, setEntradaNota] = useState('');
  const [ajusteNewStock, setAjusteNewStock] = useState('');
  const [ajusteReason, setAjusteReason] = useState('Conteo');
  const [ajusteNote, setAjusteNote] = useState('');

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = categoryFilter === 'all' || p.categoryId === categoryFilter;
      const matchesLowStock = !onlyLowStock || p.stock <= p.minStock;
      return matchesSearch && matchesCategory && matchesLowStock;
    });
  }, [products, search, categoryFilter, onlyLowStock]);

  const lowStockCount = products.filter(p => p.stock <= p.minStock).length;

  const openModal = (type: ModalType, product: Product) => {
    setSelectedProduct(product);
    setModalType(type);
    if (type === 'ajuste') {
      setAjusteNewStock(String(product.stock));
    }
  };

  const closeModal = () => {
    setModalType(null);
    setSelectedProduct(null);
    setEntradaQty('');
    setEntradaNota('');
    setAjusteNewStock('');
    setAjusteReason('Conteo');
    setAjusteNote('');
  };

  const handleEntrada = () => {
    if (!selectedProduct || !entradaQty) return;
    const qty = parseFloat(entradaQty);
    if (isNaN(qty) || qty <= 0) return;
    increaseStock(selectedProduct.id, qty, entradaNota);
    closeModal();
  };

  const handleAjuste = () => {
    if (!selectedProduct || !ajusteNewStock) return;
    const newStock = parseFloat(ajusteNewStock);
    if (isNaN(newStock) || newStock < 0) return;
    adjustStock(selectedProduct.id, newStock, ajusteReason, ajusteNote, user?.name);
    closeModal();
  };

  const handleDelete = (product: Product) => {
    if (!isGerente) return;
    if (confirm(`¿Eliminar "${product.name}"? Esta acción no se puede deshacer.`)) {
      deleteProduct(product.id);
    }
  };

  const exportExcel = () => {
    const data = products.map(p => ({
      'Producto': p.name,
      'Categoría': p.categoryName,
      'Unidad': p.unit,
      'Stock Actual': p.stock,
      'Stock Mínimo': p.minStock,
      'Precio Costo': p.costPrice,
      'Precio Venta': p.salePrice,
      'Margen %': ((calcMargin(p.salePrice, p.costPrice))).toFixed(1)
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Inventario');
    XLSX.writeFile(wb, `Inventario_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const exportPDF = () => {
    exportInventoryPDF(products);
  };

  return (
    <div className="space-y-5">
      {/* Barra de acciones */}
      <div className="card p-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => { setSelectedProduct(products[0]); setModalType('entrada'); }}
            className="btn-primary"
          >
            <Plus size={15} />
            Entrada Mercancía
          </button>
          <button
            onClick={() => { setSelectedProduct(products[0]); setModalType('ajuste'); }}
            className="btn-secondary"
          >
            <Edit3 size={15} />
            Registro Manual
          </button>

          <div className="flex-1"></div>

          <button onClick={exportExcel} className="btn-secondary">
            <Download size={15} />
            Excel
          </button>
          <button onClick={exportPDF} className="btn-secondary">
            <FileText size={15} />
            PDF
          </button>
        </div>
      </div>

      {/* Alerta stock bajo */}
      {lowStockCount > 0 && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl px-4 py-3 flex items-center gap-3">
          <AlertTriangle size={18} className="text-rose-600 flex-shrink-0" />
          <p className="text-[13px] text-rose-700">
            <strong>{lowStockCount}</strong> productos están por debajo del stock mínimo recomendado.
          </p>
        </div>
      )}

      {/* Filtros */}
      <div className="card p-4">
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-[200px]">
            <label className="flex items-center gap-1"><Search size={12} /> Buscar producto</label>
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Nombre del producto..."
            />
          </div>
          <div className="min-w-[160px]">
            <label className="flex items-center gap-1"><Filter size={12} /> Categoría</label>
            <select
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
            >
              <option value="all">Todas</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>
              ))}
            </select>
          </div>
          <label className="flex items-center gap-2 cursor-pointer px-3 py-2.5 rounded-lg hover:bg-slate-50">
            <input
              type="checkbox"
              checked={onlyLowStock}
              onChange={e => setOnlyLowStock(e.target.checked)}
              className="w-4 h-4 accent-green-600"
            />
            <span className="text-[12px] font-medium text-slate-700">Solo stock bajo</span>
          </label>
        </div>
      </div>

      {/* Tabla */}
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-[14px] font-semibold text-slate-800 flex items-center gap-2">
            <Package size={16} className="text-green-600" />
            Productos en Inventario
          </h3>
          <span className="text-[11px] text-slate-500">{filteredProducts.length} productos</span>
        </div>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Producto</th>
                <th>Unidad</th>
                <th>Stock</th>
                <th>Mín.</th>
                <th>Precio Costo</th>
                <th>Precio Venta</th>
                <th>Margen %</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map(p => {
                const margin = calcMargin(p.salePrice, p.costPrice);
                const isLow = p.stock <= p.minStock;
                return (
                  <tr key={p.id}>
                    <td>
                      <p className="font-medium text-slate-800">{p.name}</p>
                      <p className="text-[11px] text-slate-500">{p.categoryName}</p>
                    </td>
                    <td className="text-slate-600">{p.unit}</td>
                    <td>
                      <span className={`font-bold ${isLow ? 'text-rose-600' : 'text-slate-800'}`}>
                        {p.stock}
                        {isLow && ' ⚠'}
                      </span>
                    </td>
                    <td className="text-slate-500">{p.minStock}</td>
                    <td className="text-slate-600">{formatCurrency(p.costPrice)}</td>
                    <td className="font-medium text-slate-800">{formatCurrency(p.salePrice)}</td>
                    <td>
                      <span className={marginColorClass(margin)}>
                        {margin.toFixed(1)}%
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => openModal('entrada', p)}
                          className="p-1.5 rounded-md hover:bg-green-50 text-green-600 transition-colors"
                          title="Entrada de mercancía"
                        >
                          <TrendingUp size={14} />
                        </button>
                        <button
                          onClick={() => openModal('ajuste', p)}
                          className="p-1.5 rounded-md hover:bg-slate-100 text-slate-600 transition-colors"
                          title="Ajustar stock"
                        >
                          <Edit3 size={14} />
                        </button>
                        {isGerente && (
                          <button
                            onClick={() => handleDelete(p)}
                            className="p-1.5 rounded-md hover:bg-rose-50 text-rose-500 transition-colors"
                            title="Eliminar"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center py-10 text-slate-400 text-[12px]">
                    No se encontraron productos
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Entrada */}
      {modalType === 'entrada' && selectedProduct && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content max-w-md p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-[15px] font-bold text-slate-800">📦 Entrada de Mercancía</h3>
              <button onClick={closeModal} className="p-1 rounded hover:bg-slate-100">
                <X size={18} className="text-slate-500" />
              </button>
            </div>

            <div className="bg-slate-50 rounded-lg p-3 mb-4">
              <p className="text-[12px] text-slate-500">Producto seleccionado:</p>
              <p className="font-semibold text-slate-800">{selectedProduct.name}</p>
              <p className="text-[11px] text-slate-500">Stock actual: <strong>{selectedProduct.stock} {selectedProduct.unit}</strong></p>
            </div>

            <div className="space-y-4">
              <div>
                <label>Seleccionar producto</label>
                <select
                  value={selectedProduct.id}
                  onChange={e => {
                    const p = products.find(pr => pr.id === Number(e.target.value));
                    if (p) setSelectedProduct(p);
                  }}
                >
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name} (Stock: {p.stock})</option>
                  ))}
                </select>
              </div>

              <div>
                <label>Cantidad a ingresar ({selectedProduct.unit})</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={entradaQty}
                  onChange={e => setEntradaQty(e.target.value)}
                  placeholder="Ej: 10"
                />
              </div>

              <div>
                <label>Nota (opcional)</label>
                <input
                  type="text"
                  value={entradaNota}
                  onChange={e => setEntradaNota(e.target.value)}
                  placeholder="Ej: Compra a proveedor X"
                />
              </div>
            </div>

            <div className="flex gap-2 mt-6">
              <button onClick={closeModal} className="btn-secondary flex-1 justify-center">Cancelar</button>
              <button
                onClick={handleEntrada}
                disabled={!entradaQty || parseFloat(entradaQty) <= 0}
                className="btn-primary flex-1 justify-center"
              >
                Registrar Entrada
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Ajuste */}
      {modalType === 'ajuste' && selectedProduct && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content max-w-md p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-[15px] font-bold text-slate-800">⚙️ Ajuste Manual de Stock</h3>
              <button onClick={closeModal} className="p-1 rounded hover:bg-slate-100">
                <X size={18} className="text-slate-500" />
              </button>
            </div>

            <div className="bg-slate-50 rounded-lg p-3 mb-4">
              <p className="text-[12px] text-slate-500">Producto:</p>
              <p className="font-semibold text-slate-800">{selectedProduct.name}</p>
              <p className="text-[11px] text-slate-500">Stock actual: <strong>{selectedProduct.stock} {selectedProduct.unit}</strong></p>
            </div>

            <div className="space-y-4">
              <div>
                <label>Seleccionar producto</label>
                <select
                  value={selectedProduct.id}
                  onChange={e => {
                    const p = products.find(pr => pr.id === Number(e.target.value));
                    if (p) {
                      setSelectedProduct(p);
                      setAjusteNewStock(String(p.stock));
                    }
                  }}
                >
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name} (Stock: {p.stock})</option>
                  ))}
                </select>
              </div>

              <div>
                <label>Nuevo stock ({selectedProduct.unit})</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={ajusteNewStock}
                  onChange={e => setAjusteNewStock(e.target.value)}
                />
              </div>

              <div>
                <label>Razón del ajuste</label>
                <select value={ajusteReason} onChange={e => setAjusteReason(e.target.value)}>
                  <option value="Conteo">Conteo físico</option>
                  <option value="Daño">Producto dañado</option>
                  <option value="Pérdida">Pérdida</option>
                  <option value="Otro">Otro</option>
                </select>
              </div>

              <div>
                <label>Nota adicional</label>
                <input
                  type="text"
                  value={ajusteNote}
                  onChange={e => setAjusteNote(e.target.value)}
                  placeholder="Detalles adicionales..."
                />
              </div>
            </div>

            <div className="flex gap-2 mt-6">
              <button onClick={closeModal} className="btn-secondary flex-1 justify-center">Cancelar</button>
              <button
                onClick={handleAjuste}
                disabled={ajusteNewStock === ''}
                className="btn-primary flex-1 justify-center"
              >
                Actualizar Stock
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
