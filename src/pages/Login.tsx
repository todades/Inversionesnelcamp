import { useState, useEffect } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, TrendingUp, ShoppingBag, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const result = await login(email, password);
    setSubmitting(false);

    if (result.success) {
      navigate('/dashboard', { replace: true });
    } else {
      setError(result.message || 'Error al iniciar sesión');
    }
  };

  const fillCredentials = (role: 'gerente' | 'empleado') => {
    if (role === 'gerente') {
      setEmail('gerente@fruteria.com');
      setPassword('gerente123');
    } else {
      setEmail('empleado@fruteria.com');
      setPassword('emp123');
    }
    setError('');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-10 h-10 border-4 border-green-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Panel Izquierdo - Verde */}
      <div className="hidden lg:flex lg:w-[45%] bg-gradient-to-br from-green-600 via-green-700 to-emerald-800 relative overflow-hidden items-center justify-center p-12">
        {/* Círculos decorativos */}
        <div className="absolute top-20 left-20 w-64 h-64 bg-white/5 rounded-full"></div>
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-white/5 rounded-full"></div>
        <div className="absolute top-1/3 right-1/4 w-32 h-32 bg-orange-400/10 rounded-full"></div>

        <div className="relative z-10 text-white max-w-md">
          <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center text-5xl mb-8 shadow-lg">
            🥬
          </div>
          <h1 className="text-3xl font-bold mb-3 leading-tight">
            INVERSIONES<br />NELCAMP C.A.
          </h1>
          <p className="text-green-100 text-[14px] leading-relaxed mb-10">
            Sistema digital para profesionalizar tu negocio. Gestiona inventario, ventas,
            créditos y reportes en tiempo real.
          </p>

          <div className="space-y-3">
            <div className="flex items-center gap-3 text-[13px] text-green-100">
              <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center">
                <ShoppingBag size={16} />
              </div>
              <span>Control total de inventario y ventas</span>
            </div>
            <div className="flex items-center gap-3 text-[13px] text-green-100">
              <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center">
                <Users size={16} />
              </div>
              <span>Gestión de créditos y clientes</span>
            </div>
            <div className="flex items-center gap-3 text-[13px] text-green-100">
              <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center">
                <TrendingUp size={16} />
              </div>
              <span>Reportes de rentabilidad en tiempo real</span>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-white/20">
            <p className="text-[11px] text-green-200 uppercase tracking-wider font-semibold mb-2">
              Estadísticas del sistema
            </p>
            <div className="flex gap-6">
              <div>
                <p className="text-xl font-bold">500+</p>
                <p className="text-[11px] text-green-200">Clientes</p>
              </div>
              <div>
                <p className="text-xl font-bold">1000+</p>
                <p className="text-[11px] text-green-200">Transacciones</p>
              </div>
              <div>
                <p className="text-xl font-bold">100%</p>
                <p className="text-[11px] text-green-200">Control</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Panel Derecho - Formulario */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12 bg-slate-50">
        <div className="w-full max-w-md">
          {/* Logo móvil */}
          <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
            <div className="w-12 h-12 bg-green-600 rounded-xl flex items-center justify-center text-2xl">
              🥬
            </div>
            <div>
              <h1 className="text-[14px] font-bold text-slate-800 leading-tight">INVERSIONES<br />NELCAMP C.A.</h1>
              <p className="text-[10px] uppercase tracking-wider text-slate-500">Sistema Digital</p>
            </div>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-800 mb-1">Iniciar sesión</h2>
            <p className="text-[13px] text-slate-500">Ingresa tus credenciales para continuar</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-2.5 rounded-lg text-[12px]">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="email">Correo electrónico</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="correo@fruteria.com"
                  className="pl-9"
                  required
                  autoComplete="email"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password">Contraseña</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="pl-9 pr-10"
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full btn-primary justify-center py-2.5 text-[14px]"
            >
              {submitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Iniciando sesión...
                </>
              ) : 'Iniciar sesión'}
            </button>
          </form>

          {/* Acceso rápido */}
          <div className="mt-8">
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-3 text-center">
              Acceso rápido (prueba)
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => fillCredentials('gerente')}
                className="card p-3 text-left hover:border-green-300 hover:shadow-md transition-all group"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 bg-green-100 text-green-700 rounded-lg flex items-center justify-center font-bold text-sm group-hover:bg-green-600 group-hover:text-white transition-colors">
                    G
                  </div>
                  <div>
                    <p className="text-[12px] font-semibold text-slate-800">Gerente</p>
                    <p className="text-[10px] text-slate-500">Acceso total</p>
                  </div>
                </div>
              </button>

              <button
                onClick={() => fillCredentials('empleado')}
                className="card p-3 text-left hover:border-green-300 hover:shadow-md transition-all group"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 bg-slate-100 text-slate-600 rounded-lg flex items-center justify-center font-bold text-sm group-hover:bg-slate-600 group-hover:text-white transition-colors">
                    E
                  </div>
                  <div>
                    <p className="text-[12px] font-semibold text-slate-800">Empleado</p>
                    <p className="text-[10px] text-slate-500">Acceso limitado</p>
                  </div>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
