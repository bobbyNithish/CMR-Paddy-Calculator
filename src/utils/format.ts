export const numberFormat = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 3 });
export const currencyFormat = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });
export const formatNumber = (value: number): string => numberFormat.format(value);
export const formatCurrency = (value: number): string => currencyFormat.format(value);
export const formatDate = (value: string): string => new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(`${value}T00:00:00`));
