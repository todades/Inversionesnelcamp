import { format, differenceInDays, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

// Leer tasa de cambio guardada
function getExchangeRate(): number {
  if (typeof window === 'undefined') return 50;
  const saved = localStorage.getItem('nelcamp_exchange_rate');
  if (saved) {
    const parsed = parseFloat(saved);
    return isNaN(parsed) ? 50 : parsed;
  }
  return 50;
}

// Formatear moneda dual: USD + Bs.S.
export function formatCurrency(amount: number): string {
  const usd = new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2
  }).format(amount);

  const rate = getExchangeRate();
  const ves = new Intl.NumberFormat('es-VE', {
    style: 'currency',
    currency: 'VES',
    minimumFractionDigits: 2
  }).format(amount * rate);

  return `${usd} / ${ves}`;
}

// Formatear moneda VES (Bolívares Soberanos)
export function formatVES(amountUSD: number, exchangeRate: number = 50): string {
  return new Intl.NumberFormat('es-VE', {
    style: 'currency',
    currency: 'VES',
    minimumFractionDigits: 2
  }).format(amountUSD * exchangeRate);
}

// Formatear en ambas monedas
export function formatDualCurrency(amountUSD: number, exchangeRate: number = 50): string {
  return `${formatCurrency(amountUSD)} / ${formatVES(amountUSD, exchangeRate)}`;
}

// Formatear fecha
export function formatDate(dateStr: string): string {
  try {
    return format(parseISO(dateStr), 'dd/MM/yyyy', { locale: es });
  } catch {
    return dateStr;
  }
}

// Formatear fecha y hora
export function formatDateTime(dateStr: string): string {
  try {
    if (dateStr.includes('T')) {
      return format(parseISO(dateStr), 'dd/MM/yyyy HH:mm', { locale: es });
    }
    return format(parseISO(dateStr), 'dd/MM/yyyy', { locale: es });
  } catch {
    return dateStr;
  }
}

// Calcular días desde la última compra/pago
export function daysSince(dateStr: string): number {
  try {
    return differenceInDays(new Date(), parseISO(dateStr));
  } catch {
    return 0;
  }
}

// Obtener fecha actual en formato ISO (YYYY-MM-DD)
export function todayISO(): string {
  return new Date().toISOString().split('T')[0];
}

// Obtener fecha hace N días
export function daysAgoISO(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString().split('T')[0];
}

// Primer día del mes actual
export function firstDayOfMonthISO(): string {
  const date = new Date();
  date.setDate(1);
  return date.toISOString().split('T')[0];
}

// Último día del mes actual
export function lastDayOfMonthISO(): string {
  const date = new Date();
  date.setMonth(date.getMonth() + 1);
  date.setDate(0);
  return date.toISOString().split('T')[0];
}

// Calcular margen porcentual
export function calcMargin(salePrice: number, costPrice: number): number {
  if (salePrice === 0) return 0;
  return ((salePrice - costPrice) / salePrice) * 100;
}

// Clase de color según margen
export function marginColorClass(margin: number): string {
  if (margin >= 30) return 'text-green-600 font-semibold';
  if (margin >= 20) return 'text-amber-600 font-medium';
  return 'text-rose-600 font-medium';
}

// Formato largo de fecha en español
export function longDateFormat(date: Date = new Date()): string {
  return format(date, "EEEE, d 'de' MMMM 'de' yyyy", { locale: es });
}

// Generar ID único simple
export function generateId(prefix: string = ''): string {
  return `${prefix}${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
}

// Capitalizar primera letra
export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
