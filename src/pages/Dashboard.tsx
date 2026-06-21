import { useMemo } from 'react';
import {
  TrendingUp,
  ShoppingCart,
  AlertTriangle,
  Clock,
  DollarSign,
  Users,
  BarChart3
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useInventory } from '../context/InventoryContext';
import { useSales } from '../context/SalesContext';
import { formatCurrency, longDateFormat, daysSince, todayISO, daysAgoISO } from '../utils/calculations';

const PIE_COLORS = ['#f97316', '#16a34a', '#3b82f6'];

export default function Dashboard() {
  const { user } = useAuth();
  const { getStockAlerts } = useInventory();
  const { sales, providers, calculateMetrics, getSalesByCategory, getProvidersMetrics } = useSales();

  const today = todayISO();
  const weekAgo = daysAgoISO(7);

  // Métricas de hoy
  const todayMetrics = useMemo(() => {
    return calculateMetrics(today, today);
  }, [calculateMetrics, today]);

  // Métricas de la semana para las gráficas
  const weeklyData = useMemo(() => {
    const days: { date: string; label: string; revenue: number; tickets: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
      const label = dayNames[d.getDay()];
      const dayMetrics = calculateMetrics(dateStr, dateStr);
      days.push({
        date: dateStr,
        label,
        revenue: dayMetrics.totalRevenue,
        tickets: dayMetrics.transactionCount
      });
    }
    return days;
  }, [calculateMetrics]);

  const categoryData = useMemo(() => {
    return getSalesByCategory(weekAgo, today);
  }, [getSalesByCategory, weekAgo, today]);

  const stockAlerts = getStockAlerts();
  const criticalStock = stockAlerts.filter(p => p.stock <= 2);

  const providersMetrics = getProvidersMetrics();
  const totalPendingProviders = providersMetrics.totalPending;

  const overdueProviders = providers.filter(p => {
    if (p.amountPending <= 0) return false;
    return daysSince(p.arrivalDate) > 30;
  });

  const activeCustomers = useMemo(() => {
    const customerSet = new Set<string>();
    sales.forEach(s => customerSet.add(s.customer));
    return customerSet.size;
  }, [sales]);

  const recentSales = useMemo(() => {
    return [...sales]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 5);
  }, [sales]);

  return (
    <div className="space-y-6">
      {/* Saludo */}
      <div>
        <h1 className="text-xl font-bold text-slate-800">
          ¡Bienvenido/a, {user?.name?.split(' ')[0]}! 👋
        </h1>
        <p className="text-slate-500 text-[13px] mt-1 capitalize">{longDateFormat()}</p>
      </div>

      {/* Alertas de stock */}
      {criticalStock.length > 0 && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle size={20} className="text-rose-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-[13px] font-semibold text-rose-800">
                🔴 {criticalStock.length} productos con stock CRÍTICO (≤2 unidades)
              </h3>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {criticalStock.map(p => (
                  <span key={p.id} className="text-[11px] bg-rose-100 text-rose-700 px-2 py-0.5 rounded-md font-medium">
                    {p.name}: {p.stock} {p.unit}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {overdueProviders.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <Clock size={20} className="text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-[13px] font-semibold text-amber-800">
                🟡 {overdueProviders.length} facturas de proveedores vencidas (más de 30 días)
              </h3>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {overdueProviders.map((p: any) => (
                  <span key={p.id} className="text-[11px] bg-amber-100 text-amber-700 px-2 py-0.5 rounded-md font-medium">
                    {p.providerName}: {formatCurrency(p.amountPending)}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Ingresos Hoy</p>
              <p className="text-[15px] font-bold text-slate-800 mt-1 leading-tight">{formatCurrency(todayMetrics.totalRevenue)}</p>
              <p className="text-[11px] text-green-600 mt-1 flex items-center gap-1">
                <TrendingUp size={12} />
                {todayMetrics.transactionCount} ventas
              </p>
            </div>
            <div className="w-11 h-11 bg-green-50 rounded-xl flex items-center justify-center">
              <TrendingUp size={22} className="text-green-600" />
            </div>
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Ventas Hoy</p>
              <p className="text-2xl font-bold text-slate-800 mt-1">{todayMetrics.transactionCount}</p>
              <p className="text-[11px] text-blue-600 mt-1 flex items-center gap-1">
                <ShoppingCart size={12} />
                Transacciones
              </p>
            </div>
            <div className="w-11 h-11 bg-blue-50 rounded-xl flex items-center justify-center">
              <ShoppingCart size={22} className="text-blue-600" />
            </div>
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Stock Bajo</p>
              <p className="text-2xl font-bold text-slate-800 mt-1">{stockAlerts.length}</p>
              <p className="text-[11px] text-rose-600 mt-1 flex items-center gap-1">
                <AlertTriangle size={12} />
                Productos a reponer
              </p>
            </div>
            <div className="w-11 h-11 bg-rose-50 rounded-xl flex items-center justify-center">
              <AlertTriangle size={22} className="text-rose-600" />
            </div>
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Deuda a Proveedores</p>
              <p className="text-[15px] font-bold text-slate-800 mt-1 leading-tight">{formatCurrency(totalPendingProviders)}</p>
              <p className="text-[11px] text-amber-600 mt-1 flex items-center gap-1">
                <Clock size={12} />
                Por pagar
              </p>
            </div>
            <div className="w-11 h-11 bg-amber-50 rounded-xl flex items-center justify-center">
              <Clock size={22} className="text-amber-600" />
            </div>
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Ticket Promedio</p>
              <p className="text-[15px] font-bold text-slate-800 mt-1 leading-tight">{formatCurrency(todayMetrics.averageTicket)}</p>
              <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                <DollarSign size={12} />
                Por venta hoy
              </p>
            </div>
            <div className="w-11 h-11 bg-slate-100 rounded-xl flex items-center justify-center">
              <DollarSign size={22} className="text-slate-600" />
            </div>
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Clientes Activos</p>
              <p className="text-2xl font-bold text-slate-800 mt-1">{activeCustomers}</p>
              <p className="text-[11px] text-green-600 mt-1 flex items-center gap-1">
                <Users size={12} />
                Con compras recientes
              </p>
            </div>
            <div className="w-11 h-11 bg-green-50 rounded-xl flex items-center justify-center">
              <Users size={22} className="text-green-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Gráficas */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* BarChart Ventas 7 días */}
        <div className="card p-5 xl:col-span-2">
          <h3 className="text-[14px] font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <BarChart3 size={16} className="text-green-600" />
            Ventas Últimos 7 Días
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={{ stroke: '#e2e8f0' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={{ stroke: '#e2e8f0' }} tickFormatter={(v) => `$${v}`} />
                <Tooltip
                  formatter={(value: any) => [formatCurrency(Number(value)), 'Ingresos']}
                  contentStyle={{ fontSize: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}
                />
                <Bar dataKey="revenue" fill="#16a34a" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* PieChart Categorías */}
        <div className="card p-5">
          <h3 className="text-[14px] font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <PieChartIcon />
            Ventas por Categoría
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={3}
                  dataKey="value"
                  nameKey="name"
                >
                  {categoryData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: any) => [formatCurrency(Number(value)), 'Ingresos']}
                  contentStyle={{ fontSize: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}
                />
                <Legend
                  verticalAlign="bottom"
                  iconType="circle"
                  wrapperStyle={{ fontSize: '11px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Tabla últimas ventas */}
      <div className="card">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-[14px] font-semibold text-slate-800">Últimas Ventas</h3>
          <span className="text-[11px] text-slate-500">5 más recientes</span>
        </div>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Venta</th>
                <th>Fecha</th>
                <th>Cliente</th>
                <th>Productos</th>
                <th>Total</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {recentSales.map(sale => (
                <tr key={sale.id}>
                  <td className="font-mono text-[12px] font-medium text-slate-700">{sale.id}</td>
                  <td className="text-[12px] text-slate-600">{sale.date}</td>
                  <td className="text-[12px] font-medium text-slate-800">{sale.customer}</td>
                  <td>
                    <div className="flex flex-wrap gap-1">
                      {sale.items.slice(0, 2).map((item, idx) => (
                        <span key={idx} className="inline-block text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                          {item.productName} ×{item.quantity}
                        </span>
                      ))}
                      {sale.items.length > 2 && (
                        <span className="text-[10px] text-slate-400">+{sale.items.length - 2}</span>
                      )}
                    </div>
                  </td>
                  <td className="font-semibold text-green-700">{formatCurrency(sale.total)}</td>
                  <td>
                    <span className={`badge ${
                      sale.status === 'pagado' ? 'badge-green' : 'badge-amber'
                    }`}>
                      {sale.status === 'pagado' ? 'Pagado' : 'Pendiente'}
                    </span>
                  </td>
                </tr>
              ))}
              {recentSales.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-6 text-slate-400 text-[12px]">
                    No hay ventas registradas
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function PieChartIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-orange-500">
      <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
      <path d="M22 12A10 10 0 0 0 12 2v10z" />
    </svg>
  );
}
