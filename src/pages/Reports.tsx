import { useMemo, useState } from 'react';
import * as XLSX from 'xlsx';
import {
  TrendingUp,
  DollarSign,
  BarChart3,
  Receipt,
  PieChart as PieChartIcon,
  Truck,
  Download,
  Filter
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
  ReferenceLine
} from 'recharts';
import { useInventory } from '../context/InventoryContext';
import { useSales } from '../context/SalesContext';
import { formatCurrency, formatDate, firstDayOfMonthISO, lastDayOfMonthISO } from '../utils/calculations';

const PIE_COLORS = ['#f97316', '#16a34a', '#3b82f6'];

export default function Reports() {
  const { categories } = useInventory();
  const {
    sales,
    providers,
    calculateMetrics,
    getProductSales,
    getSalesByCategory,
    getSalesByDay
  } = useSales();

  const [startDate, setStartDate] = useState(firstDayOfMonthISO());
  const [endDate, setEndDate] = useState(lastDayOfMonthISO());
  const [categoryFilter, setCategoryFilter] = useState<number | 'all'>('all');

  const metrics = useMemo(() => {
    return calculateMetrics(startDate, endDate);
  }, [calculateMetrics, startDate, endDate]);

  const productSales = useMemo(() => {
    const productMap = getProductSales(startDate, endDate);
    const productCategoryMap: Record<number, number> = {
      1: 1, 2: 1, 3: 1, 4: 1, 5: 1,
      6: 2, 7: 2, 8: 2, 9: 2, 10: 2,
      11: 3, 12: 3, 13: 3, 14: 3, 15: 3
    };
    return Array.from(productMap.entries())
      .map(([id, data]) => ({
        id,
        ...data,
        profit: data.revenue - data.cost,
        margin: data.revenue > 0 ? ((data.revenue - data.cost) / data.revenue) * 100 : 0,
        categoryId: productCategoryMap[id] || 0
      }))
      .filter(p => categoryFilter === 'all' || p.categoryId === categoryFilter)
      .sort((a, b) => b.revenue - a.revenue);
  }, [getProductSales, startDate, endDate, categoryFilter]);

  const topProducts = productSales.slice(0, 6);

  const categoryData = useMemo(() => {
    const data = getSalesByCategory(startDate, endDate);
    if (categoryFilter !== 'all') {
      const cat = categories.find(c => c.id === categoryFilter);
      return data.filter(d => d.name === cat?.name);
    }
    return data;
  }, [getSalesByCategory, startDate, endDate, categoryFilter, categories]);

  const salesByDay = useMemo(() => {
    return getSalesByDay(startDate, endDate);
  }, [getSalesByDay, startDate, endDate]);

  const avgDailyRevenue = useMemo(() => {
    if (salesByDay.length === 0) return 0;
    const total = salesByDay.reduce((sum, d) => sum + d.revenue, 0);
    return total / salesByDay.length;
  }, [salesByDay]);

  const providersData = useMemo(() => {
    return providers.map(p => {
      const days = Math.floor(
        (new Date().getTime() - new Date(p.arrivalDate).getTime()) / (1000 * 60 * 60 * 24)
      );
      const pct = p.totalAmount > 0 ? (p.amountPaid / p.totalAmount) * 100 : 0;
      return {
        ...p,
        daysSinceArrival: days,
        percentPaid: pct
      };
    });
  }, [providers]);

  const totalFacturadoProveedores = providersData.reduce((s, p) => s + p.totalAmount, 0);
  const totalPagadoProveedores = providersData.reduce((s, p) => s + p.amountPaid, 0);
  const totalPendienteProveedores = providersData.reduce((s, p) => s + p.amountPending, 0);
  const porcentajePagado = totalFacturadoProveedores > 0
    ? (totalPagadoProveedores / totalFacturadoProveedores) * 100 : 0;

  const exportExcelReport = () => {
    const wb = XLSX.utils.book_new();

    // Hoja Resumen
    const resumenData = [
      { Indicador: 'Período', Valor: `${formatDate(startDate)} al ${formatDate(endDate)}` },
      { Indicador: 'Ingresos Totales', Valor: metrics.totalRevenue.toFixed(2) },
      { Indicador: 'Costo de Mercancía', Valor: metrics.totalCost.toFixed(2) },
      { Indicador: 'Ganancia Bruta', Valor: metrics.totalProfit.toFixed(2) },
      { Indicador: 'Margen %', Valor: metrics.marginPercent.toFixed(1) + '%' },
      { Indicador: 'Ticket Promedio', Valor: metrics.averageTicket.toFixed(2) },
      { Indicador: 'N° Transacciones', Valor: metrics.transactionCount },
    ];
    const wsResumen = XLSX.utils.json_to_sheet(resumenData);
    XLSX.utils.book_append_sheet(wb, wsResumen, 'Resumen');

    // Hoja Detalle Ventas
    const ventasData = sales
      .filter(s => s.date >= startDate && s.date <= endDate)
      .map(s => ({
        Fecha: s.date,
        Cliente: s.customer,
        Productos: s.items.map(i => `${i.productName}×${i.quantity}`).join(', '),
        Total: s.total,
        TipoPago: s.paymentType,
        Estado: s.status
      }));
    const wsVentas = XLSX.utils.json_to_sheet(ventasData);
    XLSX.utils.book_append_sheet(wb, wsVentas, 'Detalle Ventas');

    // Hoja Top Productos
    const topData = productSales.map((p, idx) => ({
      Ranking: idx + 1,
      Producto: p.name,
      Unidades: p.qty,
      Ingresos: p.revenue.toFixed(2),
      Costo: p.cost.toFixed(2),
      Ganancia: p.profit.toFixed(2),
      'Margen%': p.margin.toFixed(1)
    }));
    const wsTop = XLSX.utils.json_to_sheet(topData);
    XLSX.utils.book_append_sheet(wb, wsTop, 'Top Productos');

    // Hoja Proveedores
    const provData = providersData.map((p: any) => ({
      Proveedor: p.providerName,
      Producto: p.productName,
      Cantidad: `${p.quantity} ${p.unit}`,
      'Total Factura': p.totalAmount.toFixed(2),
      Pagado: p.amountPaid.toFixed(2),
      Pendiente: p.amountPending.toFixed(2),
      '% Pagado': p.percentPaid.toFixed(0) + '%',
      'Fecha Llegada': p.arrivalDate,
      'Días desde llegada': p.daysSinceArrival,
      Estado: p.paymentStatus
    }));
    const wsProv = XLSX.utils.json_to_sheet(provData);
    XLSX.utils.book_append_sheet(wb, wsProv, 'Proveedores');

    // Hoja Análisis Diario
    const dailyData = salesByDay.map(d => ({
      Fecha: d.date,
      Ingresos: d.revenue.toFixed(2),
      Tickets: d.tickets
    }));
    const wsDaily = XLSX.utils.json_to_sheet(dailyData);
    XLSX.utils.book_append_sheet(wb, wsDaily, 'Análisis Diario');

    XLSX.writeFile(wb, `Reporte_Completo_${startDate}_${endDate}.xlsx`);
  };

  const kpiCardClass = "card p-4";

  return (
    <div className="space-y-5">
      {/* Filtros */}
      <div className="card p-4">
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex items-center gap-2 text-slate-700 font-semibold text-[14px]">
            <Filter size={16} className="text-green-600" />
            Filtros del Reporte
          </div>
          <div className="flex-1"></div>
          <div>
            <label>Desde</label>
            <input
              type="date"
              value={startDate}
              onChange={e => setStartDate(e.target.value)}
              className="w-40"
            />
          </div>
          <div>
            <label>Hasta</label>
            <input
              type="date"
              value={endDate}
              onChange={e => setEndDate(e.target.value)}
              className="w-40"
            />
          </div>
          <div>
            <label>Categoría</label>
            <select
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
              className="w-44"
            >
              <option value="all">Todas las categorías</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>
              ))}
            </select>
          </div>
          <button onClick={exportExcelReport} className="btn-primary">
            <Download size={15} />
            Exportar Excel
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <div className={kpiCardClass}>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-green-50 rounded-lg flex items-center justify-center">
              <TrendingUp size={16} className="text-green-600" />
            </div>
            <p className="text-[10px] text-slate-500 uppercase font-semibold">Ingresos</p>
          </div>
          <p className="text-[13px] font-bold text-green-700 leading-tight">{formatCurrency(metrics.totalRevenue)}</p>
        </div>
        <div className={kpiCardClass}>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center">
              <DollarSign size={16} className="text-slate-600" />
            </div>
            <p className="text-[10px] text-slate-500 uppercase font-semibold">Costo</p>
          </div>
          <p className="text-[13px] font-bold text-slate-700 leading-tight">{formatCurrency(metrics.totalCost)}</p>
        </div>
        <div className={kpiCardClass}>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-emerald-50 rounded-lg flex items-center justify-center">
              <BarChart3 size={16} className="text-emerald-600" />
            </div>
            <p className="text-[10px] text-slate-500 uppercase font-semibold">Ganancia</p>
          </div>
          <p className="text-[13px] font-bold text-emerald-700 leading-tight">{formatCurrency(metrics.totalProfit)}</p>
        </div>
        <div className={kpiCardClass}>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
              <Receipt size={16} className="text-blue-600" />
            </div>
            <p className="text-[10px] text-slate-500 uppercase font-semibold">Margen %</p>
          </div>
          <p className="text-lg font-bold text-blue-700">{metrics.marginPercent.toFixed(1)}%</p>
        </div>
        <div className={kpiCardClass}>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-orange-50 rounded-lg flex items-center justify-center">
              <DollarSign size={16} className="text-orange-600" />
            </div>
            <p className="text-[10px] text-slate-500 uppercase font-semibold">Ticket Prom.</p>
          </div>
          <p className="text-[13px] font-bold text-orange-700 leading-tight">{formatCurrency(metrics.averageTicket)}</p>
        </div>
        <div className={kpiCardClass}>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center">
              <TrendingUp size={16} className="text-indigo-600" />
            </div>
            <p className="text-[10px] text-slate-500 uppercase font-semibold">Transacciones</p>
          </div>
          <p className="text-lg font-bold text-indigo-700">{metrics.transactionCount}</p>
        </div>
      </div>

      {/* Top Productos */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="card p-5">
          <h3 className="text-[14px] font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <BarChart3 size={16} className="text-green-600" />
            Top 6 Productos por Ingresos
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topProducts} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} tickFormatter={(v) => `$${v}`} />
                <YAxis
                  type="category"
                  dataKey="name"
                  tick={{ fontSize: 10, fill: '#475569' }}
                  width={110}
                />
                <Tooltip
                  formatter={(value: any, name: any) => {
                    if (name === 'revenue') return [formatCurrency(Number(value)), 'Ingresos'];
                    return [value, name];
                  }}
                  contentStyle={{ fontSize: '11px', borderRadius: '8px', border: '1px solid #e2e8f0' }}
                />
                <Bar dataKey="revenue" fill="#16a34a" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5">
          <h3 className="text-[14px] font-semibold text-slate-800 mb-4">Top Productos — Detalle</h3>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Producto</th>
                  <th>Unds</th>
                  <th>Ingresos</th>
                  <th>Ganancia</th>
                  <th>Margen</th>
                </tr>
              </thead>
              <tbody>
                {topProducts.map((p, idx) => (
                  <tr key={p.id}>
                    <td className="font-mono font-bold text-slate-500">{idx + 1}</td>
                    <td className="font-medium text-slate-800">{p.name}</td>
                    <td className="text-slate-600">{p.qty}</td>
                    <td className="font-semibold text-slate-700">{formatCurrency(p.revenue)}</td>
                    <td className="text-green-600 font-medium">{formatCurrency(p.profit)}</td>
                    <td>
                      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                        p.margin >= 40 ? 'bg-green-100 text-green-700' :
                        p.margin >= 20 ? 'bg-orange-100 text-orange-700' :
                        'bg-rose-100 text-rose-700'
                      }`}>
                        {p.margin.toFixed(1)}%
                      </span>
                    </td>
                  </tr>
                ))}
                {topProducts.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center py-6 text-slate-400 text-[12px]">
                      No hay datos para el período seleccionado
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Análisis Diario */}
      <div className="card p-5">
        <h3 className="text-[14px] font-semibold text-slate-800 mb-4 flex items-center gap-2">
          <TrendingUp size={16} className="text-green-600" />
          Ingresos Diarios
        </h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={salesByDay}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748b' }} tickFormatter={(v) => v.slice(5)} />
              <YAxis tick={{ fontSize: 11, fill: '#64748b' }} tickFormatter={(v) => `$${v}`} />
              <Tooltip
                formatter={(value: any) => formatCurrency(Number(value))}
                contentStyle={{ fontSize: '12px', borderRadius: '8px' }}
              />
              <Legend wrapperStyle={{ fontSize: '11px' }} />
              <ReferenceLine
                y={avgDailyRevenue}
                stroke="#94a3b8"
                strokeDasharray="4 4"
                label={{ value: `Prom: ${formatCurrency(avgDailyRevenue)}`, fontSize: 10, fill: '#64748b', position: 'insideTopRight' }}
              />
              <Line
                type="monotone"
                dataKey="revenue"
                name="Ingresos"
                stroke="#16a34a"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#16a34a' }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Análisis por Categoría */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="card p-5">
          <h3 className="text-[14px] font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <PieChartIcon size={16} className="text-orange-500" />
            Distribución por Categoría
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  dataKey="value"
                  nameKey="name"
                  label={({ name, percent }: any) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {categoryData.map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: any) => formatCurrency(Number(value))} contentStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5">
          <h3 className="text-[14px] font-semibold text-slate-800 mb-4">Resumen por Categoría</h3>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Categoría</th>
                  <th>Ingresos</th>
                  <th>% Total</th>
                </tr>
              </thead>
              <tbody>
                {categoryData.map((cat, idx) => {
                  const totalCat = categoryData.reduce((s, c) => s + c.value, 0);
                  const pct = totalCat > 0 ? (cat.value / totalCat) * 100 : 0;
                  return (
                    <tr key={cat.name}>
                      <td>
                        <span className="flex items-center gap-2 font-medium text-slate-800">
                          <span className="w-3 h-3 rounded-full" style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }} />
                          {cat.name}
                        </span>
                      </td>
                      <td className="font-semibold text-slate-700">{formatCurrency(cat.value)}</td>
                      <td className="text-slate-600">{pct.toFixed(1)}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Proveedores */}
      <div className="card p-5">
        <h3 className="text-[14px] font-semibold text-slate-800 mb-4 flex items-center gap-2">
          <Truck size={16} className="text-amber-600" />
          Estado de Proveedores
        </h3>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
          <div className="bg-slate-50 rounded-lg p-3 text-center">
            <p className="text-[10px] text-slate-500 uppercase font-semibold">Total Facturado</p>
            <p className="text-[15px] font-bold text-slate-800">{formatCurrency(totalFacturadoProveedores)}</p>
          </div>
          <div className="bg-green-50 rounded-lg p-3 text-center">
            <p className="text-[10px] text-green-600 uppercase font-semibold">Pagado</p>
            <p className="text-[15px] font-bold text-green-700">{formatCurrency(totalPagadoProveedores)}</p>
          </div>
          <div className="bg-amber-50 rounded-lg p-3 text-center">
            <p className="text-[10px] text-amber-600 uppercase font-semibold">Pendiente</p>
            <p className="text-[15px] font-bold text-amber-700">{formatCurrency(totalPendienteProveedores)}</p>
          </div>
          <div className="bg-blue-50 rounded-lg p-3 text-center">
            <p className="text-[10px] text-blue-600 uppercase font-semibold">% Pagado</p>
            <p className="text-[15px] font-bold text-blue-700">{porcentajePagado.toFixed(1)}%</p>
          </div>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Proveedor</th>
                <th>Producto</th>
                <th>Cantidad</th>
                <th>Total</th>
                <th>Pagado</th>
                <th>Pendiente</th>
                <th>Días</th>
              </tr>
            </thead>
            <tbody>
              {providersData.map((p: any) => (
                <tr key={p.id}>
                  <td className="font-medium text-slate-800">{p.providerName}</td>
                  <td className="text-slate-600">{p.productName}</td>
                  <td className="text-slate-600">{p.quantity} {p.unit}</td>
                  <td className="font-semibold text-slate-700">{formatCurrency(p.totalAmount)}</td>
                  <td className="text-green-600 font-medium">{formatCurrency(p.amountPaid)}</td>
                  <td className="text-amber-600 font-semibold">{formatCurrency(p.amountPending)}</td>
                  <td>
                    <span className={`text-[12px] font-semibold ${
                      p.daysSinceArrival < 15 ? 'text-green-600' :
                      p.daysSinceArrival <= 30 ? 'text-amber-600' :
                      'text-rose-600'
                    }`}>
                      {p.daysSinceArrival}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
