import { useCurrency } from '../context/CurrencyContext';

type MoneyProps = {
  amount: number;
  className?: string;
  vesClassName?: string;
  showVES?: boolean;
};

export default function Money({ amount, className = '', vesClassName = '', showVES = true }: MoneyProps) {
  const { formatCurrency, formatVES } = useCurrency();
  return (
    <span className={`inline-flex flex-col leading-tight ${className}`}>
      <span>{formatCurrency(amount)}</span>
      {showVES && (
        <span className={`text-[10px] text-slate-500 ${vesClassName}`}>
          {formatVES(amount)}
        </span>
      )}
    </span>
  );
}
