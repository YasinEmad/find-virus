interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger';
}

const variantStyles = {
  default: 'bg-gradient-to-br from-slate-800 to-slate-900 border-slate-700',
  success: 'bg-gradient-to-br from-emerald-900/50 to-emerald-800/50 border-emerald-700',
  warning: 'bg-gradient-to-br from-amber-900/50 to-amber-800/50 border-amber-700',
  danger: 'bg-gradient-to-br from-red-900/50 to-red-800/50 border-red-700',
};

const textVariantStyles = {
  default: 'text-slate-200',
  success: 'text-emerald-200',
  warning: 'text-amber-200',
  danger: 'text-red-200',
};

const accentVariantStyles = {
  default: 'text-slate-100',
  success: 'text-emerald-100',
  warning: 'text-amber-100',
  danger: 'text-red-100',
};

export default function StatsCard({
  title,
  value,
  subtitle,
  icon,
  variant = 'default',
}: StatsCardProps) {
  return (
    <div className={`rounded-2xl border-2 p-6 shadow-lg shadow-slate-950/50 transition-all duration-200 hover:shadow-xl hover:shadow-slate-950/70 hover:scale-[1.02] ${variantStyles[variant]}`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className={`text-sm font-medium uppercase tracking-wide ${textVariantStyles[variant]}`}>{title}</p>
          <p className={`text-3xl font-bold mt-3 tracking-tight ${accentVariantStyles[variant]}`}>
            {typeof value === 'number' ? value.toLocaleString() : value}
          </p>
          {subtitle && (
            <p className={`text-xs mt-3 leading-relaxed ${textVariantStyles[variant]}`}>{subtitle}</p>
          )}
        </div>
        {icon && <div className={`text-4xl opacity-80 ${accentVariantStyles[variant]}`}>{icon}</div>}
      </div>
    </div>
  );
}
