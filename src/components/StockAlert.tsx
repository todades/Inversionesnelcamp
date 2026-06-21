import { AlertTriangle } from 'lucide-react';
import { useInventory } from '../context/InventoryContext';
import { Link } from 'react-router-dom';

export default function StockAlert({ compact = false }: { compact?: boolean }) {
  const { getStockAlerts } = useInventory();
  const alerts = getStockAlerts();

  if (alerts.length === 0) return null;

  if (compact) {
    return (
      <Link
        to="/inventario"
        className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-rose-50 border border-rose-200 text-rose-700 rounded-full text-[11px] font-semibold hover:bg-rose-100 transition-colors"
      >
        <AlertTriangle size={12} />
        {alerts.length} stock bajo
      </Link>
    );
  }

  return (
    <div className="bg-rose-50 border border-rose-200 rounded-xl p-4">
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 bg-rose-100 rounded-lg flex items-center justify-center flex-shrink-0">
          <AlertTriangle size={18} className="text-rose-600" />
        </div>
        <div className="flex-1">
          <h3 className="text-[13px] font-semibold text-rose-800">
            ⚠️ Alerta: {alerts.length} productos con stock bajo
          </h3>
          <p className="text-[12px] text-rose-600 mt-0.5">
            Los siguientes productos necesitan reabastecimiento pronto:
          </p>
          <div className="flex flex-wrap gap-1.5 mt-2">
            {alerts.slice(0, 8).map(p => (
              <span
                key={p.id}
                className="inline-flex items-center gap-1 px-2 py-0.5 bg-white border border-rose-200 rounded-md text-[11px] font-medium text-rose-700"
              >
                {p.name}
                <span className="font-bold text-rose-600">({p.stock})</span>
              </span>
            ))}
            {alerts.length > 8 && (
              <span className="text-[11px] text-rose-600 font-medium">
                +{alerts.length - 8} más...
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
