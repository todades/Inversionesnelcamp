import { Link } from 'react-router-dom';
import { ShieldAlert, Home } from 'lucide-react';

export default function Forbidden() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <ShieldAlert size={40} className="text-amber-600" />
        </div>
        <h1 className="text-3xl font-bold text-slate-800 mb-2">Acceso Denegado</h1>
        <p className="text-slate-500 mb-8 text-[14px] leading-relaxed">
          No tienes permisos para acceder a esta sección. Esta funcionalidad está reservada
          para usuarios con rol de <strong>Gerente</strong>.
        </p>
        <Link
          to="/dashboard"
          className="btn-primary inline-flex items-center gap-2"
        >
          <Home size={16} />
          Volver al Dashboard
        </Link>
      </div>
    </div>
  );
}
