import { useState } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Truck,
  BarChart3,
  Users,
  LogOut,
  Menu,
  X,
  ChevronDown,
  DollarSign,
  Sun,
  Moon
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';
import { useTheme } from '../context/ThemeContext';
import { exportManualPDF } from '../utils/pdfGenerator';
import { longDateFormat } from '../utils/calculations';

const navigation = [
  {
    to: '/dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    roles: ['gerente', 'empleado']
  },
  {
    to: '/inventario',
    label: 'Inventario',
    icon: Package,
    roles: ['gerente', 'empleado']
  },
  {
    to: '/ventas',
    label: 'Ventas',
    icon: ShoppingCart,
    roles: ['gerente', 'empleado']
  },
  {
    to: '/proveedores',
    label: 'Proveedores',
    icon: Truck,
    roles: ['gerente', 'empleado']
  },
  {
    to: '/reportes',
    label: 'Reportes',
    icon: BarChart3,
    roles: ['gerente']
  },
  {
    to: '/usuarios',
    label: 'Usuarios',
    icon: Users,
    roles: ['gerente']
  }
];

const pageTitles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/inventario': 'Gestión de Inventario',
  '/ventas': 'Registro de Ventas',
  '/proveedores': 'Proveedores',
  '/reportes': 'Reportes y Análisis',
  '/usuarios': 'Gestión de Usuarios'
};

export default function Layout() {
  const { user, logout } = useAuth();
  const { exchangeRate, setExchangeRate, formatDualCurrency } = useCurrency();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [rateMenuOpen, setRateMenuOpen] = useState(false);

  const currentTitle = pageTitles[location.pathname] || 'Dashboard';
  const filteredNav = navigation.filter(item =>
    item.roles.includes(user?.role || 'empleado')
  );

  const userInitial = user?.name?.charAt(0) || '?';

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-40 w-[260px] bg-white border-r border-slate-200 flex flex-col
          transform transition-transform duration-200 ease-in-out
          lg:relative lg:translate-x-0
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {/* Cabecera Sidebar */}
        <div className="h-[70px] px-4 flex items-center gap-3 border-b border-slate-200">
          <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center text-xl shadow-sm">
            🥬
          </div>
          <div>
            <h1 className="text-[13px] font-bold text-slate-800 leading-tight">INVERSIONES NELCAMP C.A.</h1>
            <p className="text-[9px] uppercase tracking-[0.15em] text-slate-500 leading-tight mt-0.5">Sistema Digital</p>
          </div>
        </div>

        {/* Navegación */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {filteredNav.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-colors relative ${
                  isActive
                    ? 'bg-green-50 text-green-700'
                    : 'text-slate-600 hover:bg-slate-50'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-green-600 rounded-r-full" />
                  )}
                  <item.icon size={18} strokeWidth={isActive ? 2.2 : 1.8} />
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Pie Sidebar */}
        <div className="p-3 border-t border-slate-200">
          <button
            onClick={() => exportManualPDF()}
            className="w-full flex items-center gap-2 px-3 py-2 mb-2 rounded-lg text-[11px] font-medium text-slate-600 hover:bg-green-50 hover:text-green-700 transition-colors"
          >
            <span className="text-[16px]">📚</span>
            Descargar Manual PDF
          </button>
          <div className="flex items-center gap-3 px-2 py-2 border-t border-slate-100 pt-2">
            <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold ${
              user?.role === 'gerente' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'
            }`}>
              {userInitial}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[12px] font-semibold text-slate-800 truncate">{user?.name}</p>
              <p className="text-[10px] text-slate-500 capitalize">{user?.role}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Overlay móvil */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Contenido principal */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-[60px] bg-white border-b border-slate-200 px-4 lg:px-6 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 rounded-lg hover:bg-slate-100 text-slate-600"
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div>
              <h2 className="text-[15px] font-semibold text-slate-800">{currentTitle}</h2>
              <p className="text-[11px] text-slate-500 hidden sm:block capitalize">{longDateFormat()}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Toggle Tema Claro/Oscuro */}
            <button
              onClick={toggleTheme}
              className="flex items-center gap-1.5 p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors"
              title={theme === 'light' ? 'Cambiar a tema oscuro' : 'Cambiar a tema claro'}
            >
              {theme === 'light' ? (
                <Moon size={16} className="text-slate-600" />
              ) : (
                <Sun size={16} className="text-yellow-400" />
              )}
            </button>

            {/* Selector de tasa */}
            <div className="relative hidden md:block">
              <button
                onClick={() => setRateMenuOpen(!rateMenuOpen)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-slate-50 border border-slate-200 text-[11px] text-slate-600 transition-colors"
              >
                <DollarSign size={13} className="text-green-600" />
                1 USD = {exchangeRate.toFixed(2)} Bs.S.
                <ChevronDown size={12} />
              </button>

              {rateMenuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setRateMenuOpen(false)} />
                  <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-lg shadow-lg p-3 z-20 fade-in">
                    <p className="text-[11px] font-semibold text-slate-700 mb-1">Tasa de cambio</p>
                    <p className="text-[10px] text-slate-500 mb-2">1 USD equivale a:</p>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={exchangeRate}
                        onChange={e => setExchangeRate(parseFloat(e.target.value) || 0)}
                        className="flex-1 py-1.5 text-[12px]"
                      />
                      <span className="text-[11px] text-slate-600 font-medium">Bs.S.</span>
                    </div>
                    <p className="text-[9px] text-slate-400 mt-1.5">Ejemplo: {formatDualCurrency(1)}</p>
                  </div>
                </>
              )}
            </div>

            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-slate-50 transition-colors"
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold ${
                  user?.role === 'gerente' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'
                }`}>
                  {userInitial}
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-[12px] font-medium text-slate-700 leading-tight">{user?.name}</p>
                  <p className="text-[10px] text-slate-500">{user?.email}</p>
                </div>
                <ChevronDown size={16} className="text-slate-400" />
              </button>

              {userMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setUserMenuOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-lg shadow-lg py-1.5 z-20 fade-in">
                    <div className="px-3 py-2 border-b border-slate-100">
                      <p className="text-[12px] font-semibold text-slate-800">{user?.name}</p>
                      <p className="text-[11px] text-slate-500">{user?.email}</p>
                      <span className={`inline-block mt-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        user?.role === 'gerente' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {user?.role === 'gerente' ? 'Gerente' : 'Empleado'}
                      </span>
                    </div>
                    <button
                      onClick={() => {
                        setUserMenuOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-[12px] text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <LogOut size={15} />
                      Cerrar sesión
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Contenido de la página */}
        <main className="flex-1 p-4 lg:p-6 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
