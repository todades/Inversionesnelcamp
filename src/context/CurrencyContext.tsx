import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type CurrencyContextType = {
  exchangeRate: number;
  setExchangeRate: (rate: number) => void;
  formatCurrency: (amountUSD: number) => string;
  formatDualCurrency: (amountUSD: number) => string;
  formatVES: (amountUSD: number) => string;
};

const CurrencyContext = createContext<CurrencyContextType | null>(null);

const DEFAULT_RATE = 50; // 1 USD = 50 Bs.S. por defecto

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [exchangeRate, setExchangeRate] = useState<number>(() => {
    const saved = localStorage.getItem('nelcamp_exchange_rate');
    if (saved) {
      const parsed = parseFloat(saved);
      return isNaN(parsed) ? DEFAULT_RATE : parsed;
    }
    return DEFAULT_RATE;
  });

  useEffect(() => {
    localStorage.setItem('nelcamp_exchange_rate', String(exchangeRate));
  }, [exchangeRate]);

  const formatVES = (amountUSD: number): string => {
    return new Intl.NumberFormat('es-VE', {
      style: 'currency',
      currency: 'VES',
      minimumFractionDigits: 2
    }).format(amountUSD * exchangeRate);
  };

  const formatCurrency = (amountUSD: number): string => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amountUSD);
  };

  const formatDualCurrency = (amountUSD: number): string => {
    const usd = new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amountUSD);
    const ves = formatVES(amountUSD);
    return `${usd} / ${ves}`;
  };

  return (
    <CurrencyContext.Provider value={{
      exchangeRate,
      setExchangeRate,
      formatCurrency,
      formatDualCurrency,
      formatVES
    }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error('useCurrency debe usarse dentro de CurrencyProvider');
  }
  return context;
}
